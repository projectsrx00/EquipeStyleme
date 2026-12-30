import React, { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useLanguage } from "../../i18n/LanguageContext";
import { IMAGE_QUALITY } from "../../utils/constants";
import Icon from "../common/Icon";
import "./CameraCapture.css";

const CAPTURE_MAX_DIMENSION = 600;

function cameraErrorKey(error) {
  const name = error && error.name;

  if (name === "NotAllowedError" || name === "PermissionDeniedError") {
    return "camera.errors.permissionDenied";
  }
  if (name === "NotFoundError" || name === "DevicesNotFoundError") {
    return "camera.errors.notFound";
  }
  if (name === "NotReadableError" || name === "TrackStartError") {
    return "camera.errors.busy";
  }
  if (name === "SecurityError") {
    return "camera.errors.insecure";
  }
  if (name === "OverconstrainedError" || name === "ConstraintNotSatisfiedError") {
    return "camera.errors.notFound";
  }
  return "camera.errors.generic";
}

function CameraCapture({ isOpen, onClose, onCapture }) {
  const { t } = useLanguage();
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const requestRef = useRef(0);

  const [facingMode, setFacingMode] = useState("environment");
  const [ready, setReady] = useState(false);
  const [starting, setStarting] = useState(false);
  const [errorKey, setErrorKey] = useState("");
  const [captured, setCaptured] = useState("");
  const [canSwitch, setCanSwitch] = useState(false);

  const setVideoNode = useCallback((node) => {
    videoRef.current = node;
    if (node && streamRef.current) {
      node.srcObject = streamRef.current;
    }
  }, []);

  const stopStream = useCallback(() => {
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  }, []);

  const startCamera = useCallback(
    async (mode) => {
      const requestId = requestRef.current + 1;
      requestRef.current = requestId;

      stopStream();
      setReady(false);
      setErrorKey("");
      setStarting(true);

      if (
        typeof navigator === "undefined" ||
        !navigator.mediaDevices ||
        !navigator.mediaDevices.getUserMedia
      ) {
        setStarting(false);
        setErrorKey(
          window.isSecureContext
            ? "camera.errors.notSupported"
            : "camera.errors.insecure"
        );
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: {
            facingMode: { ideal: mode },
            width: { ideal: 1280 },
            height: { ideal: 960 },
          },
        });

        if (requestRef.current !== requestId) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }

        if (!stream.getVideoTracks().length) {
          stream.getTracks().forEach((track) => track.stop());
          setErrorKey("camera.errors.notFound");
          setStarting(false);
          return;
        }

        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }

        if (navigator.mediaDevices.enumerateDevices) {
          try {
            const devices = await navigator.mediaDevices.enumerateDevices();
            const cameraCount = devices.filter(
              (device) => device.kind === "videoinput"
            ).length;
            if (requestRef.current === requestId) {
              setCanSwitch(cameraCount > 1);
            }
          } catch (error) {
            // Listing devices is optional; the switch button stays hidden.
          }
        }

        setStarting(false);
      } catch (error) {
        if (requestRef.current !== requestId) {
          return;
        }
        stopStream();
        setStarting(false);
        setReady(false);
        setErrorKey(cameraErrorKey(error));
      }
    },
    [stopStream]
  );

  useEffect(() => {
    if (!isOpen) {
      requestRef.current += 1;
      stopStream();
      setReady(false);
      setStarting(false);
      setErrorKey("");
      setCaptured("");
      setCanSwitch(false);
      return undefined;
    }

    setCaptured("");
    startCamera(facingMode);

    return () => {
      requestRef.current += 1;
      stopStream();
    };
  }, [isOpen, facingMode, startCamera, stopStream]);

  useEffect(() => {
    return () => {
      requestRef.current += 1;
      stopStream();
    };
  }, [stopStream]);

  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopImmediatePropagation();
        onClose();
      }
    }

    window.addEventListener("keydown", handleKeyDown, true);

    return () => {
      window.removeEventListener("keydown", handleKeyDown, true);
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  function handleVideoReady(event) {
    event.currentTarget.play().catch(() => {
      // Autoplay can be blocked on some browsers; the stream still previews.
    });
    setReady(true);
  }

  function handleCapture() {
    const video = videoRef.current;
    if (!video || !video.videoWidth || !video.videoHeight) {
      return;
    }

    const ratio = Math.min(
      1,
      CAPTURE_MAX_DIMENSION / Math.max(video.videoWidth, video.videoHeight)
    );
    const width = Math.max(1, Math.round(video.videoWidth * ratio));
    const height = Math.max(1, Math.round(video.videoHeight * ratio));
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;

    const context = canvas.getContext("2d");
    if (facingMode === "user") {
      context.translate(width, 0);
      context.scale(-1, 1);
    }
    context.drawImage(video, 0, 0, width, height);

    const photo = canvas.toDataURL("image/jpeg", IMAGE_QUALITY);
    requestRef.current += 1;
    stopStream();
    setReady(false);
    setCaptured(photo);
  }

  function handleRetake() {
    setCaptured("");
    startCamera(facingMode);
  }

  function handleUsePhoto() {
    if (captured) {
      onCapture(captured);
    }
    onClose();
  }

  function handleOverlayMouseDown(event) {
    if (event.target === event.currentTarget) {
      onClose();
    }
  }

  function handleSwitchCamera() {
    setCaptured("");
    setFacingMode((current) =>
      current === "environment" ? "user" : "environment"
    );
  }

  const isMirrored = facingMode === "user";
  const dialog = (
    <div className="camera-overlay" onMouseDown={handleOverlayMouseDown}>
      <div
        className="camera-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="camera-title"
      >
        <div className="camera-header">
          <h2 className="camera-title" id="camera-title">
            {t("camera.title")}
          </h2>
          <button
            type="button"
            className="modal-close"
            onClick={onClose}
            aria-label={t("camera.close")}
          >
            <Icon name="close" size={20} />
          </button>
        </div>

        <div className="camera-body">
          <div className="camera-viewport">
            {captured ? (
              <img
                className="camera-captured"
                src={captured}
                alt={t("camera.photoAria")}
              />
            ) : (
              <>
                <video
                  ref={setVideoNode}
                  className={
                    isMirrored
                      ? "camera-video camera-video-mirrored"
                      : "camera-video"
                  }
                  autoPlay
                  muted
                  playsInline
                  aria-label={t("camera.videoAria")}
                  onLoadedMetadata={handleVideoReady}
                />
                {!ready && !errorKey && (
                  <div className="camera-message" role="status">
                    {t("camera.loading")}
                  </div>
                )}
                {errorKey && (
                  <div className="camera-message camera-message-error" role="alert">
                    <span>{t(errorKey)}</span>
                    <button
                      type="button"
                      className="btn btn-secondary btn-small"
                      onClick={() => startCamera(facingMode)}
                    >
                      {t("camera.retry")}
                    </button>
                  </div>
                )}
              </>
            )}
          </div>

          <p className="camera-hint">
            {captured ? t("camera.captured") : t("camera.hint")}
          </p>
        </div>

        <div className="camera-actions">
          {captured ? (
            <>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleRetake}
              >
                {t("camera.retake")}
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleUsePhoto}
              >
                {t("camera.use")}
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={onClose}
              >
                {t("camera.cancel")}
              </button>
              {canSwitch && !errorKey && (
                <button
                  type="button"
                  className="btn btn-light"
                  onClick={handleSwitchCamera}
                  disabled={starting}
                >
                  {t("camera.switch")}
                </button>
              )}
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleCapture}
                disabled={!ready || Boolean(errorKey) || starting}
              >
                {t("camera.capture")}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );

  return createPortal(dialog, document.body);
}

export default CameraCapture;

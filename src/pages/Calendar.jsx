import React, { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Link } from "react-router-dom";
import {
  addPlanning,
  updatePlanning,
  deletePlanning,
} from "../redux/slices/calendarSlice";
import CalendarView from "../components/calendar/CalendarView";
import Modal from "../components/common/Modal";
import ConfirmDialog from "../components/common/ConfirmDialog";
import OutfitDetails from "../components/outfits/OutfitDetails";
import { useLanguage } from "../i18n/LanguageContext";
import "./Calendar.css";

function toDateString(year, month, day) {
  const monthText = String(month + 1).padStart(2, "0");
  const dayText = String(day).padStart(2, "0");
  return `${year}-${monthText}-${dayText}`;
}

function getTodayString() {
  const today = new Date();
  return toDateString(today.getFullYear(), today.getMonth(), today.getDate());
}

function PlanningForm({ planning, defaultDate, outfits, onSaved, onCancel }) {
  const dispatch = useDispatch();
  const { t, tOption } = useLanguage();
  const isEditing = Boolean(planning);

  const [values, setValues] = useState({
    outfitId: planning ? planning.outfitId : "",
    date: planning ? planning.date : defaultDate,
    note: planning ? planning.note : "",
  });
  const [formErrors, setFormErrors] = useState({});

  function handleChange(event) {
    setValues({ ...values, [event.target.name]: event.target.value });
  }

  function validateForm() {
    const newErrors = {};

    if (!values.outfitId) {
      newErrors.outfitId = "calendar.form.errors.outfitRequired";
    }

    if (!values.date) {
      newErrors.date = "calendar.form.errors.dateRequired";
    } else if (!/^\d{4}-\d{2}-\d{2}$/.test(values.date)) {
      newErrors.date = "calendar.form.errors.dateInvalid";
    }

    return newErrors;
  }

  function handleSubmit(event) {
    event.preventDefault();
    const newErrors = validateForm();
    setFormErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      return;
    }

    if (isEditing) {
      dispatch(updatePlanning({ id: planning.id, ...values }));
    } else {
      dispatch(addPlanning(values));
    }

    onSaved(values.date);
  }

  return (
    <form className="calendar-form" onSubmit={handleSubmit} noValidate>
      <div className="form-group">
        <label htmlFor="planning-outfit">{t("calendar.form.outfit")}</label>
        <select
          id="planning-outfit"
          name="outfitId"
          value={values.outfitId}
          className={formErrors.outfitId ? "input-error" : ""}
          onChange={handleChange}
        >
          <option value="">{t("calendar.form.chooseOutfit")}</option>
          {outfits.map((outfit) => (
            <option key={outfit.id} value={outfit.id}>
              {outfit.name} ({tOption("occasions", outfit.occasion)})
            </option>
          ))}
        </select>
        {formErrors.outfitId && (
          <span className="error-text">{t(formErrors.outfitId)}</span>
        )}
      </div>

      <div className="form-group">
        <label htmlFor="planning-date">{t("calendar.form.date")}</label>
        <input
          id="planning-date"
          name="date"
          type="date"
          value={values.date}
          className={formErrors.date ? "input-error" : ""}
          onChange={handleChange}
        />
        {formErrors.date && (
          <span className="error-text">{t(formErrors.date)}</span>
        )}
      </div>

      <div className="form-group">
        <label htmlFor="planning-note">{t("calendar.form.note")}</label>
        <textarea
          id="planning-note"
          name="note"
          placeholder={t("calendar.form.notePlaceholder")}
          maxLength={150}
          value={values.note}
          onChange={handleChange}
        ></textarea>
      </div>

      <div className="calendar-form-actions">
        <button type="button" className="btn btn-secondary" onClick={onCancel}>
          {t("calendar.form.cancel")}
        </button>
        <button type="submit" className="btn btn-primary">
          {isEditing
            ? t("calendar.form.save")
            : t("calendar.form.submit")}
        </button>
      </div>
    </form>
  );
}

function Calendar() {
  const dispatch = useDispatch();
  const { t, tOption, formatDate } = useLanguage();
  const outfits = useSelector((state) => state.outfits.items);
  const planning = useSelector((state) => state.calendar.items);

  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());
  const [selectedDate, setSelectedDate] = useState(getTodayString());
  const [showForm, setShowForm] = useState(false);
  const [planningToEdit, setPlanningToEdit] = useState(null);
  const [planningToDelete, setPlanningToDelete] = useState(null);
  const [viewingOutfit, setViewingOutfit] = useState(null);

  function formatLongDate(dateString) {
    return formatDate(dateString, {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }

  const selectedItems = planning
    .filter((item) => item.date === selectedDate)
    .map((item) => ({
      ...item,
      outfit: outfits.find((outfit) => outfit.id === item.outfitId),
    }))
    .filter((item) => item.outfit);

  function goToPreviousMonth() {
    if (month === 0) {
      setYear(year - 1);
      setMonth(11);
    } else {
      setMonth(month - 1);
    }
  }

  function goToNextMonth() {
    if (month === 11) {
      setYear(year + 1);
      setMonth(0);
    } else {
      setMonth(month + 1);
    }
  }

  function goToToday() {
    const now = new Date();
    setYear(now.getFullYear());
    setMonth(now.getMonth());
    setSelectedDate(getTodayString());
  }

  function openAddForm() {
    setPlanningToEdit(null);
    setShowForm(true);
  }

  function openEditForm(item) {
    setPlanningToEdit(item);
    setShowForm(true);
  }

  function closeForm() {
    setShowForm(false);
    setPlanningToEdit(null);
  }

  function handleSaved(savedDate) {
    const [savedYear, savedMonth] = savedDate.split("-").map(Number);
    setYear(savedYear);
    setMonth(savedMonth - 1);
    setSelectedDate(savedDate);
    closeForm();
  }

  function confirmDelete() {
    dispatch(deletePlanning(planningToDelete.id));
    setPlanningToDelete(null);
  }

  return (
    <div className="page calendar-page">
      <div className="page-header">
        <div>
          <h1>{t("calendar.title")}</h1>
          <p>{t("calendar.subtitle")}</p>
        </div>
        {outfits.length > 0 && (
          <button
            type="button"
            className="btn btn-primary"
            onClick={openAddForm}
          >
            {t("calendar.plan")}
          </button>
        )}
      </div>

      {outfits.length === 0 ? (
        <div className="empty-state">
          <h3>{t("calendar.emptyTitle")}</h3>
          <p>{t("calendar.emptyText")}</p>
          <Link
            to="/outfit-creator"
            className="btn btn-primary calendar-empty-button"
          >
            {t("calendar.emptyCta")}
          </Link>
        </div>
      ) : (
        <div className="calendar-layout">
          <CalendarView
            year={year}
            month={month}
            planning={planning}
            outfits={outfits}
            selectedDate={selectedDate}
            onSelectDate={setSelectedDate}
            onPreviousMonth={goToPreviousMonth}
            onNextMonth={goToNextMonth}
            onToday={goToToday}
          />

          <aside className="card calendar-side">
            <h2 className="calendar-side-title">
              {formatLongDate(selectedDate)}
            </h2>

            {selectedItems.length === 0 ? (
              <p className="texte-gris calendar-side-empty">
                {t("calendar.noPlanning")}
              </p>
            ) : (
              <ul className="calendar-planning-list">
                {selectedItems.map((item) => (
                  <li key={item.id} className="calendar-planning-item">
                    <h3 className="calendar-planning-name">
                      <button
                        type="button"
                        className="calendar-outfit-button"
                        onClick={() => setViewingOutfit(item.outfit)}
                      >
                        {item.outfit.name}
                      </button>
                    </h3>
                    <div className="calendar-planning-tags">
                      <span className="badge">
                        {tOption("occasions", item.outfit.occasion)}
                      </span>
                      <span className="calendar-planning-style">
                        {tOption("styles", item.outfit.style)}
                      </span>
                    </div>
                    {item.note && (
                      <p className="calendar-planning-note">{item.note}</p>
                    )}
                    <div className="calendar-planning-actions">
                      <button
                        type="button"
                        className="btn btn-secondary btn-small"
                        onClick={() => openEditForm(item)}
                      >
                        {t("common.edit")}
                      </button>
                      <button
                        type="button"
                        className="btn btn-primary btn-small"
                        onClick={() => setPlanningToDelete(item)}
                      >
                        {t("common.delete")}
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}

            <button
              type="button"
              className="btn btn-light btn-block"
              onClick={openAddForm}
            >
              {t("calendar.planToday")}
            </button>
          </aside>
        </div>
      )}

      <Modal
        isOpen={showForm}
        title={
          planningToEdit
            ? t("calendar.modal.edit")
            : t("calendar.modal.add")
        }
        onClose={closeForm}
      >
        <PlanningForm
          planning={planningToEdit}
          defaultDate={selectedDate}
          outfits={outfits}
          onSaved={handleSaved}
          onCancel={closeForm}
        />
      </Modal>

      <OutfitDetails
        outfit={viewingOutfit}
        onClose={() => setViewingOutfit(null)}
      />

      <ConfirmDialog
        isOpen={planningToDelete !== null}
        title={t("calendar.deleteTitle")}
        message={
          planningToDelete
            ? t("calendar.deleteMessage", {
                outfit: planningToDelete.outfit.name,
                date: formatLongDate(planningToDelete.date),
              })
            : ""
        }
        confirmText={t("calendar.deleteConfirm")}
        onConfirm={confirmDelete}
        onCancel={() => setPlanningToDelete(null)}
      />
    </div>
  );
}

export default Calendar;

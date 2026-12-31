import data from "./styleme-data.json";

try {
  if (!localStorage.getItem("styleme_seeded")) {
    Object.entries(data).forEach(([key, value]) => {
      if (localStorage.getItem(key) === null) {
        localStorage.setItem(key, value);
      }
    });
    localStorage.setItem("styleme_seeded", "1");
  }
} catch (error) {
  console.error(error);
}
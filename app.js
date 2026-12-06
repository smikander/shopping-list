const form = document.querySelector("#shopping-form");
const input = document.querySelector("#item-input");
const list = document.querySelector("#shopping-list");
const counter = document.querySelector("#item-counter");
const progress = document.querySelector("#shopping-progress");
const clearButton = document.querySelector("#clear-checked");
const emptyMessage = document.querySelector("#empty-message");

const STORAGE_KEY = "shopping-list-items";

let items = loadItems();

function loadItems() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));

    if (!Array.isArray(saved)) {
      return [];
    }

    return saved.filter(
      (item) =>
        item &&
        typeof item.id === "string" &&
        typeof item.name === "string" &&
        typeof item.checked === "boolean",
    );
  } catch (error) {
    console.error("Listan lataaminen epäonnistui:", error);
    return [];
  }
}

function saveItems() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch (error) {
    console.error("Listan tallentaminen epäonnistui:", error);
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const value = input.value.trim();

  if (!value) {
    return;
  }

  const newItem = {
    id: crypto.randomUUID(),
    name: value,
    checked: false,
  };

  items.push(newItem);

  saveItems();
  renderList();

  input.value = "";
  input.focus();
});

function renderItem(product) {
  const item = document.createElement("li");
  item.classList.add("list-item");

  const label = document.createElement("label");
  label.classList.add("item-label");

  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.checked = product.checked;
  checkbox.id = `item-${product.id}`;

  const text = document.createElement("span");
  text.textContent = product.name;

  checkbox.addEventListener("change", () => {
    product.checked = checkbox.checked;
    saveItems();

    const hadFocus = document.activeElement === checkbox;

    renderList();

    if (hadFocus) {
      document.getElementById(`item-${product.id}`)?.focus();
    }
  });

  const deleteButton = document.createElement("button");
  deleteButton.type = "button";
  deleteButton.classList.add("delete-button");
  deleteButton.textContent = "Poista";
  deleteButton.setAttribute("aria-label", `Poista ${product.name}`);

  deleteButton.addEventListener("click", () => {
    items = items.filter((entry) => entry.id !== product.id);

    saveItems();
    item.remove();
    updateSummary();
  });

  label.append(checkbox, text);
  item.append(label, deleteButton);
  list.append(item);
}

function updateSummary() {
  const total = items.length;
  const checked = items.filter((item) => item.checked).length;

  counter.textContent = `${checked} / ${total} ostettu`;

  progress.max = total || 1;
  progress.value = checked;

  clearButton.disabled = checked === 0;
  emptyMessage.hidden = total > 0;
}

function renderList() {
  list.replaceChildren();

  const sortedItems = [...items].sort(
    (a, b) => Number(a.checked) - Number(b.checked),
  );

  sortedItems.forEach(renderItem);

  updateSummary();
}

clearButton.addEventListener("click", () => {
    items = items.filter(item => !item.checked);

    saveItems();
    renderList();
});

renderList();

if ("serviceWorker" in navigator) {
    window.addEventListener("load", async () => {
        try {
            await navigator.serviceWorker.register("./sw.js");
            console.log("Service Worker rekisteröity.");
        } catch (error) {
            console.error(
                "Service Workerin rekisteröinti epäonnistui:",
                error
            );
        }
    });
}

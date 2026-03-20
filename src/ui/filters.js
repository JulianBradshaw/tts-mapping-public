function toTitleCase(value) {
  return value
    .replace(/-/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function appendOption(selectEl, value, label) {
  const option = document.createElement("option");
  option.value = value;
  option.textContent = label;
  selectEl.append(option);
}

export function createFilters({ systems, sectorSelectEl, statusSelectEl, onChange }) {
  const sectors = [...new Set(systems.map((system) => system.sector))].sort();
  const statuses = [...new Set(systems.map((system) => system.status))].sort();

  sectors.forEach((sector) => appendOption(sectorSelectEl, sector, sector));
  statuses.forEach((status) => appendOption(statusSelectEl, status, toTitleCase(status)));

  function currentFilters() {
    return {
      sector: sectorSelectEl.value,
      status: statusSelectEl.value
    };
  }

  function triggerChange() {
    onChange?.(currentFilters());
  }

  sectorSelectEl.addEventListener("change", triggerChange);
  statusSelectEl.addEventListener("change", triggerChange);

  function reset() {
    sectorSelectEl.value = "all";
    statusSelectEl.value = "all";
    triggerChange();
  }

  return {
    getFilters: currentFilters,
    reset
  };
}

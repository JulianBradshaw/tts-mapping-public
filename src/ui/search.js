function normalize(value) {
  return value.trim().toLowerCase();
}

function buildOption(optionListEl, value) {
  const option = document.createElement("option");
  option.value = value;
  optionListEl.append(option);
}

export function createSearch({ systems, inputEl, optionListEl, buttonEl, onSelect, onMiss }) {
  systems
    .map((system) => system.name)
    .sort((left, right) => left.localeCompare(right))
    .forEach((name) => buildOption(optionListEl, name));

  function findSystem(query) {
    const normalized = normalize(query);
    if (!normalized) {
      return null;
    }

    const exactMatch = systems.find((system) => normalize(system.name) === normalized);
    if (exactMatch) {
      return exactMatch;
    }

    return (
      systems.find((system) => normalize(system.name).startsWith(normalized)) ??
      systems.find((system) => normalize(system.name).includes(normalized))
    );
  }

  function triggerSelect() {
    const match = findSystem(inputEl.value);
    if (match) {
      onSelect(match);
    } else {
      onMiss?.(inputEl.value);
    }
  }

  buttonEl.addEventListener("click", triggerSelect);
  inputEl.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      triggerSelect();
    }
  });

  return {
    setValue(value) {
      inputEl.value = value;
    }
  };
}

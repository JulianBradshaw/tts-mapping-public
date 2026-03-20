function formatTravelDays(days) {
  if (days === null || days === undefined) {
    return "n/a";
  }
  return `${days.toFixed(1)} days`;
}

export function createPanel({ nameEl, metaEl, notesEl, tagsEl, statusEl }) {
  function clear() {
    nameEl.textContent = "No system selected";
    metaEl.textContent = "Click a star marker to inspect details.";
    notesEl.textContent = "Use drag to orbit, scroll to zoom, click to pin.";
    tagsEl.textContent = "";
    statusEl.textContent = "Ready";
  }

  function showSystem(system) {
    const altitude = system.z === 0 ? "mid-plane" : `${system.z} ly vertical`;
    const sectorLine =
      system.region && system.region !== system.sector
        ? `${system.sector} (${system.region})`
        : system.sector;
    nameEl.textContent = system.name;
    metaEl.textContent =
      `${sectorLine} | ${system.status} | ${system.distanceLy} ly from Sol | ` +
      `${formatTravelDays(system.travelDays)} @ max human FTL`;
    notesEl.textContent = system.notes || "No additional lore notes.";
    tagsEl.textContent = system.tags.length > 0 ? system.tags.map((tag) => `#${tag}`).join(" ") : "";
    statusEl.textContent = `Pinned: ${system.name} (${altitude})`;
  }

  return { clear, showSystem };
}

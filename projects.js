(() => {
  "use strict";

  const section = document.querySelector(".portfolio-projects");
  if (!section) return;

  const categories = [...section.querySelectorAll(".pj-categories a")];
  const groups = [...section.querySelectorAll(".pj-group")];
  const dialog = section.querySelector(".pj-dialog");
  const dialogTitle = dialog.querySelector("#pj-dialog-title");
  const dialogContent = dialog.querySelector(".pj-dialog-content");
  const closeButton = dialog.querySelector(".pj-close");
  let activeDetails;
  let activeTrigger;

  function selectGroup(group) {
    for (const item of groups) item.hidden = item !== group;
    for (const link of categories) {
      if (link.hash.slice(1) === group.id) {
        link.setAttribute("aria-current", "true");
      } else {
        link.removeAttribute("aria-current");
      }
    }
  }

  function resetDialog() {
    if (!activeDetails) return;
    activeDetails.append(dialogContent.firstElementChild);
    const trigger = activeTrigger;
    activeDetails = null;
    activeTrigger = null;
    document.documentElement.classList.remove("pj-dialog-open");
    if (trigger.getClientRects().length) trigger.focus({ preventScroll: true });
  }

  function openDetails(details, trigger = details.querySelector("summary")) {
    if (typeof dialog.showModal !== "function") {
      details.open = true;
      return;
    }
    if (activeDetails === details && dialog.open) return;
    if (activeDetails) resetDialog();
    activeDetails = details;
    activeTrigger = trigger;
    dialogTitle.textContent = details.closest(".pj-card").querySelector("h4").textContent;
    dialogContent.append(details.querySelector(".pj-details-body"));
    if (!dialog.open) dialog.showModal();
    document.documentElement.classList.add("pj-dialog-open");
    dialog.scrollTop = 0;
    closeButton.focus({ preventScroll: true });
  }

  function visitHash() {
    const target = document.getElementById(location.hash === "#player-overlay" ? "jurassic-thailand-details" : location.hash.slice(1));
    const group = target?.closest(".pj-group");
    if (!group) {
      if (dialog.open) closeProject();
      return;
    }
    selectGroup(group);
    if (target.matches(".pj-details")) {
      target.closest(".pj-card").scrollIntoView({ block: "start", behavior: "instant" });
      openDetails(target);
    } else {
      if (dialog.open) closeProject();
      target.scrollIntoView({ block: "start", behavior: "instant" });
    }
  }

  for (const link of categories) {
    link.addEventListener("click", event => {
      if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      selectGroup(document.getElementById(link.hash.slice(1)));
      if (location.hash !== link.hash) history.pushState(null, "", link.hash);
    });
  }

  for (const details of section.querySelectorAll(".pj-details")) {
    details.querySelector("summary").addEventListener("click", event => {
      if (typeof dialog.showModal !== "function") return;
      event.preventDefault();
      openDetails(details);
    });
  }

  for (const link of section.querySelectorAll("[data-project-dialog]")) {
    link.addEventListener("click", event => {
      if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      if (typeof dialog.showModal !== "function") return;
      const details = document.getElementById(link.hash.slice(1));
      if (!details?.matches(".pj-details")) return;
      event.preventDefault();
      openDetails(details, link);
    });
  }

  function closeProject() {
    const category = activeDetails?.closest(".pj-group");
    if (activeDetails && location.hash.slice(1) === activeDetails.id) {
      history.replaceState(null, "", "#" + category.id);
    }
    dialog.close();
    resetDialog();
  }
  closeButton.addEventListener("click", closeProject);
  dialog.addEventListener("cancel", event => {
    event.preventDefault();
    closeProject();
  });
  dialog.addEventListener("click", event => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) {
      closeProject();
    }
  });

  document.addEventListener("portfolio:language", () => {
    if (activeDetails) {
      dialogTitle.textContent = activeDetails.closest(".pj-card").querySelector("h4").textContent;
    }
  });
  window.addEventListener("hashchange", visitHash);
  section.dataset.filtered = "";
  selectGroup(groups[0]);
  visitHash();
})();

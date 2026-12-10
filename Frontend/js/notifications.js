const modalVariants = {
  info: "fa-circle-info",
  success: "fa-circle-check",
  error: "fa-circle-exclamation",
};

let activeModal;

function getModal() {
  if (activeModal) {
    return activeModal;
  }

  const modal = document.createElement("dialog");
  modal.className = "arcade-modal";
  modal.setAttribute("aria-labelledby", "arcade-modal-title");
  modal.setAttribute("aria-describedby", "arcade-modal-message");
  modal.innerHTML = `
    <div class="arcade-modal__content">
      <span class="arcade-modal__icon" aria-hidden="true">
        <i></i>
      </span>
      <p class="arcade-modal__eyebrow">ARCADE UPDATE</p>
      <h2 id="arcade-modal-title"></h2>
      <p id="arcade-modal-message"></p>
      <button class="arcade-modal__action" type="button" autofocus>Continue</button>
    </div>
  `;
  modal.addEventListener("click", (event) => {
    if (event.target === modal) {
      modal.close();
    }
  });
  modal.querySelector(".arcade-modal__action").addEventListener("click", () => {
    modal.close();
  });
  document.body.append(modal);
  activeModal = modal;
  return modal;
}

export function showModal(title, message, variant = "info", actionLabel = "Continue") {
  const modal = getModal();
  const icon = modalVariants[variant] || modalVariants.info;

  modal.className = `arcade-modal arcade-modal--${variant}`;
  modal.querySelector(".arcade-modal__icon i").className = `fa-solid ${icon}`;
  modal.querySelector("#arcade-modal-title").textContent = title;
  modal.querySelector("#arcade-modal-message").textContent = message;
  modal.querySelector(".arcade-modal__action").textContent = actionLabel;

  return new Promise((resolve) => {
    modal.addEventListener("close", resolve, { once: true });
    modal.showModal();
  });
}

export function setFormLoading(form, isLoading, loadingLabel = "Please wait...") {
  const submitButton = form.querySelector('button[type="submit"]');
  if (!submitButton) {
    throw new Error("The authentication form is missing its submit button.");
  }

  if (isLoading) {
    submitButton.dataset.defaultContent = submitButton.innerHTML;
    submitButton.replaceChildren();

    const spinner = document.createElement("span");
    spinner.className = "auth-loading-spinner";
    spinner.setAttribute("aria-hidden", "true");

    const label = document.createElement("span");
    label.textContent = loadingLabel;
    submitButton.append(spinner, label);
  } else if (submitButton.dataset.defaultContent) {
    submitButton.innerHTML = submitButton.dataset.defaultContent;
    delete submitButton.dataset.defaultContent;
  }

  submitButton.disabled = isLoading;
  submitButton.classList.toggle("auth-submit--loading", isLoading);
  form.setAttribute("aria-busy", String(isLoading));
  form.querySelectorAll("input").forEach((input) => {
    input.disabled = isLoading;
  });
}

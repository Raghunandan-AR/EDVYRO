/* ==========================================================================
   Kesar Bakes — Interactive Scripts
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  const header = document.getElementById('siteHeader');
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mobileNav = document.getElementById('mobileNav');
  const mobileNavLinks = document.querySelectorAll('.mobile-nav-link');
  const orderProductButtons = document.querySelectorAll('.order-product-btn');

  const form = document.getElementById('orderEnquiryForm');
  const formSuccess = document.getElementById('formSuccess');
  const successSummary = document.getElementById('successSummary');
  const resetFormBtn = document.getElementById('resetFormBtn');

  const fullNameInput = document.getElementById('fullName');
  const phoneInput = document.getElementById('phone');
  const emailInput = document.getElementById('email');
  const productSelect = document.getElementById('product');
  const quantityInput = document.getElementById('quantity');
  const deliveryDateInput = document.getElementById('deliveryDate');

  const fullNameError = document.getElementById('fullNameError');
  const phoneError = document.getElementById('phoneError');
  const emailError = document.getElementById('emailError');
  const quantityError = document.getElementById('quantityError');

  // Set current year in footer
  const yearEl = document.getElementById('currentYear');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  // Set minimum delivery date to today
  if (deliveryDateInput) {
    const today = new Date().toISOString().split('T')[0];
    deliveryDateInput.setAttribute('min', today);
  }

  // Subtle header shadow on scroll
  const handleScroll = () => {
    if (!header) return;
    header.classList.toggle('scrolled', window.scrollY > 12);
  };
  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  // Mobile navigation toggle
  const setMobileMenuState = (isOpen) => {
    if (!mobileMenuBtn || !mobileNav) return;
    mobileMenuBtn.setAttribute('aria-expanded', String(isOpen));
    mobileMenuBtn.setAttribute(
      'aria-label',
      isOpen ? 'Close navigation menu' : 'Open navigation menu'
    );
    mobileNav.hidden = !isOpen;
  };

  if (mobileMenuBtn && mobileNav) {
    mobileMenuBtn.addEventListener('click', () => {
      const isCurrentlyOpen = mobileMenuBtn.getAttribute('aria-expanded') === 'true';
      setMobileMenuState(!isCurrentlyOpen);
    });

    mobileNavLinks.forEach((link) => {
      link.addEventListener('click', () => setMobileMenuState(false));
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        setMobileMenuState(false);
      }
    });
  }

  // Pre-select product when clicking "Order" on any menu card
  orderProductButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const selectedProduct = button.getAttribute('data-product');
      if (productSelect && selectedProduct) {
        productSelect.value = selectedProduct;
      }

      // Ensure form is visible if user previously submitted
      if (form && formSuccess && form.hidden) {
        form.hidden = false;
        formSuccess.hidden = true;
      }

      const contactSection = document.getElementById('contact');
      if (contactSection) {
        contactSection.scrollIntoView({ behavior: 'smooth' });
      }
      if (fullNameInput) {
        setTimeout(() => fullNameInput.focus({ preventScroll: true }), 450);
      }
    });
  });

  // Validation helpers
  const setFieldError = (input, errorEl, message) => {
    if (!input || !errorEl) return;
    errorEl.textContent = message;
    if (message) {
      input.classList.add('input-error');
      input.setAttribute('aria-invalid', 'true');
    } else {
      input.classList.remove('input-error');
      input.removeAttribute('aria-invalid');
    }
  };

  const validateFullName = () => {
    const value = fullNameInput.value.trim();
    if (!value) {
      setFieldError(fullNameInput, fullNameError, 'Please enter your full name.');
      return false;
    }
    if (value.length < 2) {
      setFieldError(fullNameInput, fullNameError, 'Name must be at least 2 characters long.');
      return false;
    }
    setFieldError(fullNameInput, fullNameError, '');
    return true;
  };

  const validatePhone = () => {
    const raw = phoneInput.value.trim();
    if (!raw) {
      setFieldError(phoneInput, phoneError, 'Please enter your phone number.');
      return false;
    }
    // Strip spaces, dashes, parentheses, and optional leading +91
    const normalized = raw.replace(/[\s\-()]/g, '').replace(/^\+91/, '');
    const isValidIndianMobile = /^[6-9]\d{9}$/.test(normalized);
    const isValidGeneralDigits = /^\d{10,13}$/.test(normalized);

    if (!isValidIndianMobile && !isValidGeneralDigits) {
      setFieldError(
        phoneInput,
        phoneError,
        'Please enter a valid 10-digit phone number (e.g., 9876543210).'
      );
      return false;
    }
    setFieldError(phoneInput, phoneError, '');
    return true;
  };

  const validateEmail = () => {
    const value = emailInput.value.trim();
    if (!value) {
      setFieldError(emailInput, emailError, 'Please enter your email address.');
      return false;
    }
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (!emailPattern.test(value)) {
      setFieldError(
        emailInput,
        emailError,
        'Please enter a valid email address (e.g., name@example.com).'
      );
      return false;
    }
    setFieldError(emailInput, emailError, '');
    return true;
  };

  const validateQuantity = () => {
    const qty = Number(quantityInput.value);
    if (!Number.isInteger(qty) || qty < 1 || qty > 50) {
      setFieldError(quantityInput, quantityError, 'Please choose a quantity between 1 and 50.');
      return false;
    }
    setFieldError(quantityInput, quantityError, '');
    return true;
  };

  // Live error clearing on input
  if (fullNameInput) fullNameInput.addEventListener('input', validateFullName);
  if (phoneInput) phoneInput.addEventListener('input', validatePhone);
  if (emailInput) emailInput.addEventListener('input', validateEmail);
  if (quantityInput) quantityInput.addEventListener('input', validateQuantity);

  // Form submission
  if (form) {
    form.addEventListener('submit', (event) => {
      event.preventDefault();

      const isNameValid = validateFullName();
      const isPhoneValid = validatePhone();
      const isEmailValid = validateEmail();
      const isQtyValid = validateQuantity();

      if (!isNameValid || !isPhoneValid || !isEmailValid || !isQtyValid) {
        const firstInvalid = form.querySelector('.input-error');
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      const customerName = fullNameInput.value.trim();
      const selectedItem = productSelect ? productSelect.value : 'Custom Treat';
      const qty = quantityInput ? quantityInput.value : '1';
      const dateVal = deliveryDateInput && deliveryDateInput.value
        ? ` for ${deliveryDateInput.value}`
        : '';

      if (successSummary) {
        successSummary.textContent = `Hi ${customerName}, your enquiry for ${qty} × ${selectedItem}${dateVal} has been recorded locally for preview.`;
      }

      form.hidden = true;
      if (formSuccess) {
        formSuccess.hidden = false;
      }
    });
  }

  // Reset form for another enquiry
  if (resetFormBtn && form && formSuccess) {
    resetFormBtn.addEventListener('click', () => {
      form.reset();
      [
        [fullNameInput, fullNameError],
        [phoneInput, phoneError],
        [emailInput, emailError],
        [quantityInput, quantityError],
      ].forEach(([input, errorEl]) => setFieldError(input, errorEl, ''));

      formSuccess.hidden = true;
      form.hidden = false;
      if (fullNameInput) fullNameInput.focus();
    });
  }
});

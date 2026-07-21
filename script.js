document.addEventListener('DOMContentLoaded', () => {
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  const menuToggle = document.querySelector('.menu-toggle');
  const navLinks = document.querySelector('.nav-links');
  if (menuToggle && navLinks) {
    menuToggle.addEventListener('click', () => navLinks.classList.toggle('open'));
  }

  const searchInput = document.querySelector('[data-search]');
  const cards = Array.from(document.querySelectorAll('[data-search-item]'));
  if (searchInput && cards.length) {
    searchInput.addEventListener('input', (event) => {
      const query = event.target.value.trim().toLowerCase();
      let matched = 0;
      cards.forEach((card) => {
        const text = card.textContent.toLowerCase();
        const visible = !query || text.includes(query);
        card.classList.toggle('hidden', !visible);
        if (visible) matched += 1;
      });
      const emptyState = document.querySelector('[data-empty-state]');
      if (emptyState) emptyState.classList.toggle('hidden', matched !== 0);
    });
  }

  const couponForm = document.querySelector('[data-coupon-form]');
  const couponMessage = document.querySelector('[data-coupon-message]');
  if (couponForm && couponMessage) {
    couponForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const code = new FormData(couponForm).get('coupon')?.toString().trim().toUpperCase();
      if (code === 'MURUGANFREE') {
        couponMessage.innerHTML = '<strong>வெற்றி!</strong> உங்கள் உறுப்பினர் பயிற்சி இலவசமாக செயல்படுத்தப்பட்டது.';
        couponMessage.style.color = '#d8f4dd';
      } else {
        couponMessage.innerHTML = '<strong>தவறு!</strong> செல்லுபடியாகும் கூப்பன் குறியீடு உள்ளிடவும்.';
        couponMessage.style.color = '#ffd2d2';
      }
    });
  }

  const newsletterForm = document.querySelector('[data-newsletter-form]');
  if (newsletterForm) {
    newsletterForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const email = new FormData(newsletterForm).get('email');
      const feedback = document.querySelector('[data-newsletter-feedback]');
      if (feedback) {
        feedback.textContent = `நன்றி! ${email} என்பதற்கு ஆன்மீக புதுப்பிப்புகள் அனுப்பப்படும்.`;
      }
    });
  }
});

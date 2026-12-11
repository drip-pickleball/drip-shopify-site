/**
 * DRIP sign-up form — <drip-signup> (sections/drip-newsletter-banner.liquid).
 *
 * Two modes, picked by the section's settings:
 *
 * - KLAVIYO: when both `data-klaviyo-public-key` and `data-klaviyo-list-id` are
 *   set, the email is subscribed to that list through Klaviyo's client API (the
 *   same call the Mint Sport banner makes). Klaviyo's own flows take it from
 *   there. Nothing in this file needs to change to go live — fill in the two
 *   settings in the theme editor.
 *
 * - PLACEHOLDER: while either is blank the form validates the address and
 *   shows the success message, but sends nothing anywhere. A console note says
 *   so, so nobody mistakes it for a working list.
 *
 * Bots: a honeypot field people never see. If it is filled in, pretend success.
 */

const KLAVIYO_REVISION = '2026-07-15';
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

class DripSignup extends HTMLElement {
  connectedCallback() {
    this.form = this.querySelector('form');
    this.email = this.querySelector('input[type="email"]');
    this.website = this.querySelector('input[name="website"]');
    this.submit = this.querySelector('button[type="submit"]');
    this.status = this.querySelector('[data-status]');
    this.success = this.querySelector('[data-success]');
    this.successEmail = this.querySelector('[data-success-email]');

    this.form?.addEventListener('submit', this.onSubmit);
  }

  disconnectedCallback() {
    this.form?.removeEventListener('submit', this.onSubmit);
  }

  setStatus(message) {
    if (this.status) this.status.textContent = message;
  }

  onSubmit = async (event) => {
    event.preventDefault();

    const address = this.email.value.trim();

    if (this.website?.value) {
      this.showSuccess(address);
      return;
    }

    if (!EMAIL_PATTERN.test(address)) {
      this.setStatus(this.dataset.invalidMessage || 'Please enter a valid email address.');
      this.email.focus();
      return;
    }

    this.setStatus('');
    this.submit.disabled = true;

    try {
      const { klaviyoPublicKey, klaviyoListId, source } = this.dataset;

      if (klaviyoPublicKey && klaviyoListId) {
        await subscribe(klaviyoPublicKey, klaviyoListId, address, source);
      } else {
        console.info('[drip-signup] No Klaviyo list connected yet: the address was not saved.');
      }

      this.showSuccess(address);
    } catch (error) {
      console.error(error);
      this.setStatus(this.dataset.errorMessage || 'Something went wrong. Please try again.');
    } finally {
      this.submit.disabled = false;
    }
  };

  showSuccess(address) {
    if (this.successEmail) this.successEmail.textContent = address;
    this.form.hidden = true;
    this.success.hidden = false;
    this.success.focus();
  }
}

async function subscribe(publicKey, listId, email, source) {
  const response = await fetch(
    `https://a.klaviyo.com/client/subscriptions?company_id=${encodeURIComponent(publicKey)}`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/vnd.api+json',
        revision: KLAVIYO_REVISION,
      },
      body: JSON.stringify({
        data: {
          type: 'subscription',
          attributes: {
            custom_source: source,
            profile: { data: { type: 'profile', attributes: { email } } },
          },
          relationships: { list: { data: { type: 'list', id: listId } } },
        },
      }),
    }
  );

  if (!response.ok) throw new Error(`Klaviyo responded ${response.status}: ${await response.text()}`);
}

if (!customElements.get('drip-signup')) {
  customElements.define('drip-signup', DripSignup);
}

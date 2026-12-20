const appointmentForm = document.querySelector('#booking-form');
const phoneDialog = document.querySelector('#booking-phone');
const phoneForm = document.querySelector('#booking-phone-form');
const { track } = window.NR;
const query = new URLSearchParams(location.search);
const { service, date, reference, remarks } = appointmentForm.elements;
const phone = phoneForm.elements.phone;
const extras = document.querySelector('#booking-extras');
const preview = document.querySelector('#reference-preview');
const fileError = document.querySelector('#file-error');
let referenceUrl;
let validatingImage = false;

const requestedService = query.get('service');
if ([...service.options].some(option => option.value === requestedService)) {
  service.value = requestedService;
}
if (query.get('style')) {
  remarks.value = query.get('style').slice(0, 1500);
  extras.open = true;
}

const today = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit'
}).formatToParts(new Date());
date.min = ['year','month','day'].map(type => today.find(part => part.type === type).value).join('-');

appointmentForm.addEventListener('input', () => track('booking_started'), { once: true });
appointmentForm.addEventListener('submit', event => {
  event.preventDefault();
  if (validatingImage) {
    extras.open = true;
    reference.focus();
    return;
  }
  phoneDialog.showModal();
});

phone.addEventListener('input', () => phone.setCustomValidity(''));
phoneForm.addEventListener('submit', event => {
  event.preventDefault();
  const number = phone.value.trim();
  const digits = number.replace(/\D/g, '');
  if (!/^\+?[\d ()-]+$/.test(number) || digits.length < 10 || digits.length > 15) {
    phone.setCustomValidity('Enter a valid mobile number, with country code if needed.');
    phone.reportValidity();
    return;
  }

  const details = new FormData(appointmentForm);
  const lines = [
    'Hello Nail Revolution, I’d like to book an appointment.',
    '',
    'Service: ' + service.selectedOptions[0].text,
    'Name: ' + details.get('name').trim(),
    'Mobile: ' + number
  ];
  if (date.value) lines.push('Preferred date: ' + date.value);
  lines.push('Preferred time: ' + details.get('time'));
  if (remarks.value.trim()) lines.push('Inspiration: ' + remarks.value.trim());
  if (reference.files.length) lines.push('I have a reference photo to attach.');
  lines.push('', 'Please confirm availability and pricing.');
  const destination = new URL(phoneForm.dataset.whatsapp);
  destination.searchParams.set('text', lines.join('\n'));
  track('whatsapp_click');
  location.href = destination.href;
});

reference.addEventListener('change', async () => {
  const file = reference.files[0];
  if (referenceUrl) URL.revokeObjectURL(referenceUrl);
  preview.hidden = true;
  fileError.textContent = '';
  validatingImage = Boolean(file);
  if (!file) return;

  try {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 5 * 1024 * 1024) {
      throw new Error('Choose a JPG, PNG or WebP image up to 5 MB.');
    }
    const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
    if (reference.files[0] !== file) return;
    const valid = (file.type === 'image/jpeg' && bytes[0] === 255 && bytes[1] === 216)
      || (file.type === 'image/png' && bytes[0] === 137 && bytes[1] === 80 && bytes[2] === 78)
      || (file.type === 'image/webp' && String.fromCharCode(...bytes.slice(0, 4)) === 'RIFF'
        && String.fromCharCode(...bytes.slice(8, 12)) === 'WEBP');
    if (!valid) throw new Error('This file does not match its image format.');
    referenceUrl = URL.createObjectURL(file);
    preview.src = referenceUrl;
    preview.hidden = false;
  } catch (error) {
    if (reference.files[0] === file) {
      fileError.textContent = `${error.message} You can continue without a photo.`;
      reference.value = '';
    }
  } finally {
    if (reference.files[0] === file || !reference.files.length) validatingImage = false;
  }
});

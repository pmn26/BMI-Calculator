const WEB_APP_URL = 'https://script.google.com/macros/s/AKfycbwmUiTirlRrTmSnRj9e-mLn2aPi4WJidHpgBOi4k6oeDGKebFekKl2jKMB0fn6NmARFJA/exec';

const form = document.getElementById('bmiForm');
const resultCard = document.getElementById('resultCard');
const resultPlaceholder = document.getElementById('resultPlaceholder');
const resultGreeting = document.getElementById('resultGreeting');
const bmiValueEl = document.getElementById('bmiValue');
const resultBadge = document.getElementById('resultBadge');
const resultCategory = document.getElementById('resultCategory');
const resultMessage = document.getElementById('resultMessage');

const requiredFields = [
  { id: 'name', errorId: 'nameError', label: 'Full Name' },
  { id: 'age', errorId: 'ageError', label: 'Age' },
  { id: 'sex', errorId: 'sexError', label: 'Sex' },
  { id: 'weight', errorId: 'weightError', label: 'Weight' },
  { id: 'height', errorId: 'heightError', label: 'Height' },
];

form.addEventListener('submit', function (e) {
  e.preventDefault();

  clearErrors();

  let isValid = true;
  requiredFields.forEach(function (field) {
    const input = document.getElementById(field.id);
    const value = input.value.trim();

    if (value === '') {
      markInvalid(field, `${field.label} is required.`);
      isValid = false;
    } else if ((field.id === 'age' || field.id === 'weight' || field.id === 'height') && Number(value) <= 0) {
      // if-else: reject non-positive numeric values
      markInvalid(field, `${field.label} must be a positive number.`);
      isValid = false;
    }
  });

  if (!isValid) {
    return;
  }

  const name = document.getElementById('name').value.trim();
  const age = parseInt(document.getElementById('age').value, 10);
  const sex = document.getElementById('sex').value;
  const weight = parseFloat(document.getElementById('weight').value);
  const heightCm = parseFloat(document.getElementById('height').value);

  const heightM = heightCm / 100;
  const bmi = +(weight / (heightM * heightM)).toFixed(1);

  let category, message, color;

switch (true) {
    case bmi < 18.5:
      category = 'Underweight';
      color = 'var(--underweight)';
      message = 'Consider a balanced, calorie-sufficient diet and consult a nutritionist if this persists.';
      break;
    case bmi < 25:
      category = 'Normal';
      color = 'var(--normal)';
      message = 'Great! Keep up your healthy habits with regular activity and balanced meals.';
      break;
    case bmi < 30:
      category = 'Overweight';
      color = 'var(--overweight)';
      message = 'Consider more physical activity and mindful eating. Small daily changes help a lot.';
      break;
    default:
      category = 'Obese';
      color = 'var(--obese)';
      message = 'We recommend consulting a healthcare provider for a personalized wellness plan.';
  }

  const record = { name, age, sex, weight, heightCm, bmi, category, timestamp: new Date().toISOString() };

  showResult(name, bmi, category, message, color);
  recordSubmission(record);

  form.reset();
});

function markInvalid(field, text) {
  const input = document.getElementById(field.id);
  const errorEl = document.getElementById(field.errorId);
  input.classList.add('invalid');
  errorEl.textContent = text;
}

function clearErrors() {
  requiredFields.forEach(function (field) {
    document.getElementById(field.id).classList.remove('invalid');
    document.getElementById(field.errorId).textContent = '';
  });
}

function showResult(name, bmi, category, message, color) {
  resultGreeting.textContent = `Here's your result, ${name}!`;
  bmiValueEl.textContent = bmi;
  resultCategory.textContent = category;
  resultCategory.style.color = color;
  resultMessage.textContent = message;
  resultBadge.style.background = color;

  resultCard.classList.remove('hidden');
  resultPlaceholder.classList.add('hidden');
  resultCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function recordSubmission(record) {
  if (!WEB_APP_URL || WEB_APP_URL === 'YOUR_WEB_APP_URL') {
    console.warn('WEB_APP_URL is not set yet — skipping Google Sheet recording.');
    return;
  }

  fetch(WEB_APP_URL, {
    method: 'POST',
    body: JSON.stringify(record),
  })
    .then(function () {
      console.log('Submission sent to Google Sheet:', record);
    })
    .catch(function (err) {
      console.error('Could not record submission:', err);
    });
}
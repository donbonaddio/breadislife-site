// Builds the Bread is Life interest form in Google Forms, with a response Sheet,
// and logs the IDs that go into form.json on breadislife.app.
//
// How to run (about 2 minutes):
//   1. Go to https://script.google.com and click "New project".
//   2. Delete what's in the editor, paste this whole file, and click Save.
//   3. Pick createInterestForm in the function menu and click Run.
//   4. Google asks for permission to manage your forms and spreadsheets: review and allow.
//   5. Copy everything in the Execution log and give it to Claude.
//
// Run it once. Each run makes a new form and Sheet.
//
// If a run already made the form but stopped before logging the IDs, don't run
// createInterestForm again. Paste the form's edit link (from forms.google.com, the address
// bar while editing it) into EXISTING_FORM_URL below, save, and run finishInterestForm.

//
// After changing wording in form.json (and here), run syncFormText with EXISTING_FORM_URL set:
// it copies the description, confirmation, titles, help text and options into the form.

const EXISTING_FORM_URL = '';
// The questions are copied from form.json, so they match the site and app exactly.

const CONFIG = {
  "title": "Fresh sourdough in Enfield: would you buy it?",
  "description": "I'm Don, an Enfield neighbor who has baked sourdough from the same starter for 10 years. I'm thinking of offering weekly bread for Saturday-morning pickup in Enfield, starting around Christmas. I'm not taking orders or payments yet, while I wait on my state cottage food license. This form just tells me what people want. It takes about a minute. If you leave your contact details, you'll hear first when pre-orders open.",
  "confirmation": "Thanks! I'll be in touch when pre-orders open, probably in mid-December. Questions? Email Don at don@donstech.com.",
  "questions": [
    {
      "id": "buy",
      "type": "checkboxes",
      "required": true,
      "title": "Which of these would you buy?",
      "options": [
        "Country sourdough loaf, $11",
        "Focaccia, 9×13 slab with herbs and sea salt, $14",
        "Cranberry pecan sourdough, $14",
        "Cinnamon raisin sourdough, $13",
        "Sourdough bagels, half dozen, $15",
        "Seeded sourdough (flax, sunflower, pumpkin, sesame), $13",
        "None of these at these prices"
      ]
    },
    {
      "id": "often",
      "type": "choice",
      "required": true,
      "title": "How often would you buy?",
      "options": [
        "Every week",
        "Every other week",
        "About once a month",
        "Holidays and special occasions only",
        "Probably not"
      ]
    },
    {
      "id": "price",
      "type": "choice",
      "required": true,
      "title": "What do you think of $11 for a large (about 1¾ lb) country loaf?",
      "options": [
        "A good deal",
        "About right",
        "A bit high, but I'd still buy it",
        "Too high for me"
      ]
    },
    {
      "id": "count",
      "type": "choice",
      "required": false,
      "title": "How many items would you usually get at once?",
      "options": [
        "1",
        "2",
        "3 or more"
      ]
    },
    {
      "id": "pickup",
      "type": "choice",
      "required": true,
      "title": "Would Saturday pickup, 9 a.m. to noon, at my home in Enfield work for you?",
      "options": [
        "Yes",
        "Maybe, but another time would suit me better",
        "No"
      ]
    },
    {
      "id": "betterTime",
      "type": "text",
      "required": false,
      "title": "What day and time would work better?",
      "showIf": {
        "question": "pickup",
        "answer": "Maybe, but another time would suit me better"
      }
    },
    {
      "id": "subscription",
      "type": "choice",
      "required": false,
      "title": "Would you sign up for a weekly bread subscription?",
      "help": "Prepay for 4 weeks, pick up every Saturday, and get one loaf free each month.",
      "options": [
        "Yes",
        "Maybe",
        "No"
      ]
    },
    {
      "id": "wishlist",
      "type": "text",
      "required": false,
      "title": "Anything else you'd want me to bake?",
      "help": "For example rye, baguettes or sandwich loaves. Please note: I can't make gluten-free bread, and every item is made in a home kitchen that also handles nuts and seeds."
    },
    {
      "id": "heard",
      "type": "choice",
      "required": false,
      "title": "How did you hear about this?",
      "options": [
        "I tasted the bread",
        "A neighbor or friend",
        "Facebook",
        "Nextdoor",
        "Other"
      ]
    },
    {
      "id": "name",
      "type": "text",
      "required": false,
      "title": "Your name"
    },
    {
      "id": "contact",
      "type": "text",
      "required": false,
      "title": "Email or phone, so I can tell you when pre-orders open",
      "help": "I'll only use it for bread updates, and you can opt out any time."
    }
  ]
};

function createInterestForm() {
  const form = FormApp.create(CONFIG.title);
  form.setDescription(CONFIG.description);
  form.setConfirmationMessage(CONFIG.confirmation);
  form.setAllowResponseEdits(false);
  form.setLimitOneResponsePerUser(false); // would force a Google sign-in
  form.setShowLinkToRespondAgain(false);
  form.setProgressBar(false);
  try { form.setCollectEmail(false); } catch (e) {}
  try { form.setRequireLogin(false); } catch (e) {} // Workspace accounts only

  const items = {};
  CONFIG.questions.forEach(q => {
    let item;
    if (q.type === 'checkboxes') {
      item = form.addCheckboxItem().setChoiceValues(q.options);
    } else if (q.type === 'choice') {
      item = form.addMultipleChoiceItem().setChoiceValues(q.options);
    } else {
      item = form.addTextItem();
    }
    item.setTitle(q.title).setRequired(q.required);
    let help = q.help || '';
    if (q.showIf) help = 'Only if you answered "Maybe" to question 5.';
    if (help) item.setHelpText(help);
    items[q.id] = item;
  });

  const sheet = SpreadsheetApp.create(CONFIG.title + ' (responses)');
  form.setDestination(FormApp.DestinationType.SPREADSHEET, sheet.getId());

  // Forms made by script may start unpublished; publish so the site can post to it.
  try { if (form.setPublished && !form.isPublished()) form.setPublished(true); } catch (e) {}
  try { if (form.setAcceptingResponses) form.setAcceptingResponses(true); } catch (e) {}

  logIds(form);
}

function finishInterestForm() {
  if (!EXISTING_FORM_URL) throw new Error('Paste the form\'s edit link into EXISTING_FORM_URL first.');
  const form = FormApp.openByUrl(EXISTING_FORM_URL);
  try { if (form.setPublished && !form.isPublished()) form.setPublished(true); } catch (e) {}
  try { form.setAcceptingResponses(true); } catch (e) {}
  logIds(form);
}

function syncFormText() {
  if (!EXISTING_FORM_URL) throw new Error('Paste the form\'s edit link into EXISTING_FORM_URL first.');
  const form = FormApp.openByUrl(EXISTING_FORM_URL);
  const items = form.getItems();
  if (items.length !== CONFIG.questions.length) {
    throw new Error('Expected ' + CONFIG.questions.length + ' questions, found ' + items.length);
  }
  form.setTitle(CONFIG.title);
  form.setDescription(CONFIG.description);
  form.setConfirmationMessage(CONFIG.confirmation);
  CONFIG.questions.forEach((q, i) => {
    let item;
    if (q.type === 'checkboxes') item = items[i].asCheckboxItem().setChoiceValues(q.options);
    else if (q.type === 'choice') item = items[i].asMultipleChoiceItem().setChoiceValues(q.options);
    else item = items[i].asTextItem();
    item.setTitle(q.title).setRequired(q.required);
    item.setHelpText(q.showIf ? 'Only if you answered "Maybe" to question 5.' : (q.help || ''));
  });
  Logger.log('Form wording updated: ' + form.getPublishedUrl());
}

function logIds(form) {
  const items = form.getItems();
  if (items.length !== CONFIG.questions.length) {
    throw new Error('Expected ' + CONFIG.questions.length + ' questions, found ' + items.length);
  }
  // Each question\'s "entry.NNN" name, read from a pre-filled link.
  const entries = {};
  CONFIG.questions.forEach((q, i) => {
    const item = items[i];
    let r;
    if (q.type === 'checkboxes') r = item.asCheckboxItem().createResponse([q.options[0]]);
    else if (q.type === 'choice') r = item.asMultipleChoiceItem().createResponse(q.options[0]);
    else r = item.asTextItem().createResponse('x');
    const url = form.createResponse().withItemResponse(r).toPrefilledUrl();
    const m = url.match(/entry\.(\d+)=/);
    entries[q.id] = m ? 'entry.' + m[1] : '';
  });

  const published = form.getPublishedUrl();
  const idMatch = published.match(/\/forms\/d\/e\/([^/]+)\//);
  const sheetId = form.getDestinationId();
  const result = {
    googleFormId: idMatch ? idMatch[1] : '',
    entries: entries,
    formLink: published,
    editLink: form.getEditUrl(),
    sheetLink: sheetId ? 'https://docs.google.com/spreadsheets/d/' + sheetId + '/edit' : ''
  };
  Logger.log('BREADISLIFE_FORM_IDS ' + JSON.stringify(result, null, 2));
}

// ---------------------------------------------------------------------------
// Free Country loaf pickups: a second form and Sheet, separate from the survey.
// Run createLoafForm once and give Claude the BREADISLIFE_LOAF_IDS block from the log.

function createLoafForm() {
  const form = FormApp.create('Bread is Life: free Country loaf pickups');
  form.setDescription('Pickup requests for a free tasting Country loaf. Filled in from breadislife.app.');
  form.setConfirmationMessage("You're all set. I'll email or text you the address and confirm your time. Don");
  form.setAllowResponseEdits(false);
  form.setLimitOneResponsePerUser(false);
  form.setShowLinkToRespondAgain(false);
  try { form.setCollectEmail(false); } catch (e) {}
  try { form.setRequireLogin(false); } catch (e) {}

  const items = [
    ['pickup', form.addTextItem().setTitle('Pickup day and time').setRequired(true)],
    ['name', form.addTextItem().setTitle('Your name').setRequired(true)],
    ['contact', form.addTextItem().setTitle('Email or phone, for the address and to confirm').setRequired(true)],
    ['note', form.addTextItem().setTitle('Anything I should know?').setRequired(false)]
  ];

  const sheet = SpreadsheetApp.create('Bread is Life: free Country loaf pickups (responses)');
  form.setDestination(FormApp.DestinationType.SPREADSHEET, sheet.getId());
  try { if (form.setPublished && !form.isPublished()) form.setPublished(true); } catch (e) {}
  try { form.setAcceptingResponses(true); } catch (e) {}

  const entries = {};
  items.forEach(([id, item]) => {
    const url = form.createResponse().withItemResponse(item.createResponse('x')).toPrefilledUrl();
    const m = url.match(/entry\.(\d+)=/);
    entries[id] = m ? 'entry.' + m[1] : '';
  });
  const published = form.getPublishedUrl();
  const idMatch = published.match(/\/forms\/d\/e\/([^/]+)\//);
  Logger.log('BREADISLIFE_LOAF_IDS ' + JSON.stringify({
    googleFormId: idMatch ? idMatch[1] : '',
    entries: entries,
    editLink: form.getEditUrl(),
    sheetLink: sheet.getUrl()
  }, null, 2));
}

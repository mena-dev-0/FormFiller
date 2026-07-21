(function () {
  'use strict';

  const SOURCE_WEIGHT = {
    label: 5,
    'aria-label': 4,
    placeholder: 3,
    name: 2,
    id: 1
  };

  const FIELD_PATTERNS = {
    firstName: {
      en: [
        /\bfirst\s*name\b/, /\bgiven\s*name\b/, /\bfname\b/,
        /\bfirst\b.*\bname\b/, /\bfirst\b/
      ],
      ar: [
        /الاسم\s*الأول/, /الاسم\s*الاول/, /الاول\b/, /\bfirst/i
      ]
    },
    lastName: {
      en: [
        /\blast\s*name\b/, /\bfamily\s*name\b/, /\bsurname\b/,
        /\blname\b/, /\blast\b.*\bname\b/, /\blast\b/
      ],
      ar: [
        /الاسم\s*العائلة/, /الاسم\s*العائلي/, /اسم\s*العائلة/,
        /الكنية/, /اللقب/, /\blast/i
      ]
    },
    fullName: {
      en: [
        /\bfull\s*name\b/, /\byour\s*name\b/, /\bapplicant\s*name\b/,
        /\bcandidate\s*name\b/, /\bstudent\s*name\b/, /\bname\b/
      ],
      ar: [
        /الاسم\s*الكامل/, /\bname\b/, /الاسم/
      ]
    },
    email: {
      en: [
        /\bemail\b/, /\be.?mail\b/, /\bmail\b/, /\belectronic\s*mail\b/,
        /\beaddress\b/, /\be\s*address\b/
      ],
      ar: [
        /البريد\s*الإلكتروني/, /البريد\s*الالكتروني/,
        /الإيميل/, /الايميل/, /\bemail/i
      ]
    },
    phone: {
      en: [
        /\bphone\b/, /\bmobile\b/, /\btelephone\b/, /\btel[:.\s]/,
        /\bcell\b/, /\bcontact\s*number\b/, /\bphone\s*number\b/,
        /\bcellular\b/
      ],
      ar: [
        /رقم\s*الهاتف/, /الهاتف/, /الجوال/, /رقم\s*الجوال/,
        /الموبايل/, /الرقم\s*المحمول/, /\bphone/i
      ]
    },
    address: {
      en: [/\baddress\b/],
      ar: [/العنوان/, /\baddress/i]
    },
    city: {
      en: [/\bcity\b/, /\btown\b/],
      ar: [/المدينة/, /\bcity/i]
    },
    country: {
      en: [/\bcountry\b/, /\bnation\b/],
      ar: [/الدولة/, /البلد/, /\bcountry/i]
    },
    university: {
      en: [
        /\buniversity\b/, /\bcollege\b/, /\binstitute\b/,
        /\bschool\b/, /\bacademic\s*institution\b/,
        /\buni\b/
      ],
      ar: [
        /الجامعة/, /الكلية/, /المعهد/, /المؤسسة\s*التعليمية/,
        /\buniversity/i
      ]
    },
    faculty: {
      en: [
        /\bfaculty\b/, /\bmajor\b/, /\bdepartment\b/, /\bprogram\b/,
        /\bdegree\s*program\b/, /\bfield\s*of\s*study\b/,
        /\bstudy\s*field\b/, /\bdiscipline\b/
      ],
      ar: [
        /التخصص/, /القسم/, /\bfaculty/i
      ]
    },
    gpa: {
      en: [
        /\bgpa\b/, /\bgrade\s*point\b/, /\bcgpa\b/,
        /\boverall\s*grade\b/, /\bacademic\s*average\b/,
        /\bgrade\s*average\b/, /\bgpa\s*out\s*of\b/
      ],
      ar: [
        /المعدل/, /التقدير/, /\bgpa/i
      ]
    },
    graduationYear: {
      en: [
        /\bgraduat(?:e|ion)\s*year\b/, /\byear\s*graduat(?:e|ion)\b/,
        /\bclass\s*of\b/, /\bgrad\s*year\b/,
        /\bexpected\s*graduation\b/, /\byear\b.*\bgraduat/,
        /\bgraduat.*\byear\b/, /\bintake\b/, /\bcohort\b/
      ],
      ar: [
        /سنة\s*التخرج/, /عام\s*التخرج/, /تاريخ\s*التخرج/,
        /graduat/
      ]
    },
    linkedin: {
      en: [/\blinkedin\b/, /\blinked\s*in\b/],
      ar: [/\blinkedin/i]
    },
    github: {
      en: [/\bgithub\b/, /\bgit\s*hub\b/],
      ar: [/\bgithub/i]
    },
    portfolio: {
      en: [
        /\bportfolio\b/, /\bwebsite\b/, /\bpersonal\s*website\b/,
        /\burl\b/, /\bonline\s*profile\b/
      ],
      ar: [/\bportfolio/i, /الموقع/, /الموقع\s*الشخصي/]
    },
    cv: {
      en: [
        /\bcv\b/, /\bcurriculum\s*vitae\b/, /\bresume\b/,
        /\bcv\s*url\b/, /\bresume\s*url\b/, /\battach\s*cv\b/
      ],
      ar: [
        /السيرة\s*الذاتية/, /\bcv/i
      ]
    },
    gender: {
      en: [/\bgender\b/, /\bsex\b/],
      ar: [/الجنس/, /النوع/, /\bgender/i]
    },
    dateOfBirth: {
      en: [
        /\bdate\s*of\s*birth\b/, /\bdob\b/, /\bbirth\s*date\b/,
        /\bbirthday\b/, /\bdate\s*born\b/
      ],
      ar: [
        /تاريخ\s*الميلاد/, /الميلاد/, /\bdob/i, /\bbirth/i
      ]
    },
    nationality: {
      en: [/\bnationality\b/, /\bcitizenship\b/],
      ar: [/الجنسية/, /المواطنة/, /\bnationality/i]
    },
    idNumber: {
      en: [
        /\bid\b/, /\bid\s*number\b/, /\bstudent\s*id\b/,
        /\bnational\s*id\b/, /\bpassport\b/, /\bid\s*no\b/,
        /\bidentification\b/, /\bidentity\b/, /\bssn\b/,
        /\bsocial\s*security\b/, /\bdriver.?s\s*license\b/
      ],
      ar: [
        /رقم\s*الهوية/, /الهوية/, /رقم\s*البطاقة/, /البطاقة/,
        /الرقم\s*الوطني/, /الرقم\s*القومي/, /جواز\s*السفر/, /\bid/i
      ]
    },
    arabicName: {
      en: [
        /\barabic\s*name\b/, /\bname\s*in\s*arabic\b/
      ],
      ar: [
        /الاسم\s*بالعربي/, /الاسم\s*العربي/, /الاسم\s*باللغة\s*العربية/,
        /\barabic/i
      ]
    },
    major: {
      en: [
        /\bmajor\b/, /\bmajor\s*field\b/, /\bstudy\s*major\b/
      ],
      ar: [
        /التخصص\s*الدراسي/, /\bmajor/i
      ]
    }
  };

  const FULL_NAME_DELIMITERS = /[\s,،]+/;

  function parseIdentifier(str) {
    return str
      .replace(/([a-z])([A-Z])/g, '$1 $2')
      .replace(/[-_]+/g, ' ')
      .replace(/[^\w\s]/g, ' ');
  }

  function normalizeText(str) {
    return str
      .replace(/[*:;·•\-–—]+/g, ' ')
      .replace(/\s{2,}/g, ' ')
      .trim();
  }

  function getFieldTexts(element) {
    const sources = [];

    const label = element.labels?.[0];
    if (label) {
      sources.push({ text: label.textContent, source: 'label' });
    }

    const parent = element.closest(
      '[class*="field"], [class*="form"], [class*="group"], ' +
      '.field, .form-group, .input-group, [class*="input"], ' +
      '[class*="control"], [class*="row"]'
    );
    if (parent) {
      const labelEl = parent.querySelector(
        'label, [class*="label"], legend, [class*="title"], [class*="heading"]'
      );
      if (labelEl && !sources.some(s => s.source === 'label' && s.text === labelEl.textContent)) {
        sources.push({ text: labelEl.textContent, source: 'label' });
      }
    }

    const ariaLabel = element.getAttribute('aria-label');
    if (ariaLabel) {
      sources.push({ text: ariaLabel, source: 'aria-label' });
    }

    const placeholder = element.getAttribute('placeholder');
    if (placeholder) {
      sources.push({ text: placeholder, source: 'placeholder' });
    }

    const nameAttr = element.getAttribute('name');
    if (nameAttr) {
      sources.push({ text: nameAttr, source: 'name' });
    }

    const id = element.getAttribute('id');
    if (id) {
      sources.push({ text: id, source: 'id' });
    }

    const ariaLabelledby = element.getAttribute('aria-labelledby');
    if (ariaLabelledby) {
      const rootNode = element.getRootNode();
      const refEl = (rootNode.getElementById || document.getElementById).call(rootNode, ariaLabelledby);
      if (refEl) {
        sources.push({ text: refEl.textContent, source: 'aria-label' });
      }
    }

    if (!id && !ariaLabelledby) {
      const forLabel = element.closest('label');
      if (forLabel && !sources.some(s => s.source === 'label' && forLabel.textContent.includes(s.text))) {
        sources.push({ text: forLabel.textContent, source: 'label' });
      }
    }

    if (!placeholder && !ariaLabel && !nameAttr) {
      const prev = element.previousElementSibling;
      if (prev && /label|heading|title|span/i.test(prev.tagName)) {
        sources.push({ text: prev.textContent, source: 'aria-label' });
      }
    }

    const listItem = element.closest('[role="listitem"], [role="group"]');
    if (listItem) {
      const heading = listItem.querySelector(
        '[role="heading"], [class*="header"], [class*="title"], [class*="label"], [class*="question"]'
      );
      if (heading && heading.textContent.trim()) {
        const text = heading.textContent.trim();
        if (!sources.some(s => s.text.trim() === text)) {
          sources.push({ text, source: 'aria-label' });
        }
      }
    }

    const roleGroup = element.closest('[role="radiogroup"], [role="listbox"], [role="combobox"]');
    if (roleGroup) {
      const labelledby = roleGroup.getAttribute('aria-labelledby');
      if (labelledby) {
        const rootNode = roleGroup.getRootNode();
        const refEl = (rootNode.getElementById || document.getElementById).call(rootNode, labelledby);
        if (refEl && refEl.textContent.trim()) {
          const text = refEl.textContent.trim();
          if (!sources.some(s => s.text.trim() === text)) {
            sources.push({ text, source: 'aria-label' });
          }
        }
      }
      const groupHeading = roleGroup.querySelector(
        '[role="heading"], [class*="label"], [class*="title"]'
      );
      if (groupHeading && groupHeading.textContent.trim()) {
        const text = groupHeading.textContent.trim();
        if (!sources.some(s => s.text.trim() === text)) {
          sources.push({ text, source: 'aria-label' });
        }
      }
    }

    const frameworkContainer = element.closest(
      '[data-automation-id], ' +
      '[class*="office-form"], [class*="officeForm"], ' +
      '[class*="form-question"], [class*="question-item"], [class*="field-container"], ' +
      '.freebirdFormviewerViewNumberedItemContainer, ' +
      '[class*="quantumWiz"]'
    );
    if (frameworkContainer) {
      const title = frameworkContainer.querySelector(
        '[class*="title"], [class*="heading"], [class*="label"], [class*="question"], ' +
        '[role="heading"], legend, ' +
        '.freebirdFormviewerViewItemsItemItemHeader, ' +
        '[class*="office-form-question-title"]'
      );
      if (title && title.textContent.trim()) {
        const text = title.textContent.trim();
        if (!sources.some(s => s.text.trim() === text)) {
          sources.push({ text, source: 'aria-label' });
        }
      }
    }

    let sibParent = element.parentElement;
    for (let i = 0; i < 5 && sibParent; i++) {
      let foundInput = false;
      for (const child of sibParent.children) {
        if (child === element || child.contains(element)) {
          foundInput = true;
          break;
        }
        if (!foundInput && child.textContent.trim()) {
          const text = child.textContent.trim();
          if (text.length > 2 && !sources.some(s => s.text.trim() === text)) {
            sources.push({ text, source: 'aria-label' });
            foundInput = true;
            break;
          }
        }
      }
      sibParent = sibParent.parentElement;
    }

    return sources;
  }

  function scoreDetection(fieldType, rawText, source) {
    const patterns = FIELD_PATTERNS[fieldType];
    if (!patterns) return 0;

    const baseWeight = SOURCE_WEIGHT[source] || 1;
    const norm = normalizeText(rawText).toLowerCase();

    let score = 0;

    for (const lang of ['en', 'ar']) {
      for (const regex of patterns[lang]) {
        if (regex.test(rawText)) {
          score = Math.max(score, baseWeight * 10);
        }
        if (regex.test(norm)) {
          score = Math.max(score, baseWeight * 8);
        }
      }
    }

    if (source === 'name' || source === 'id') {
      const parsed = parseIdentifier(rawText).toLowerCase();
      for (const lang of ['en', 'ar']) {
        for (const regex of patterns[lang]) {
          if (regex.test(parsed)) {
            score = Math.max(score, baseWeight * 6);
          }
        }
      }
    }

    return score;
  }

  function detectFieldType(sources) {
    const scores = {};

    for (const { text, source } of sources) {
      for (const fieldType of Object.keys(FIELD_PATTERNS)) {
        const sc = scoreDetection(fieldType, text, source);
        if (sc > 0) {
          scores[fieldType] = (scores[fieldType] || 0) + sc;
        }
      }
    }

    const sorted = Object.entries(scores)
      .sort((a, b) => b[1] - a[1]);

    if (sorted.length > 0) {
      return sorted.map(([fieldType, score]) => ({ fieldType, score }));
    }

    if (sources.length > 0) {
      const raw = normalizeText(sources[0].text).toLowerCase().replace(/\s+/g, '_');
      if (raw.length >= 2) {
        return [{ fieldType: raw, score: 0.5 }];
      }
    }

    return [];
  }

  function smartNameSplit(fullName) {
    const parts = fullName.trim().split(FULL_NAME_DELIMITERS).filter(Boolean);
    if (parts.length === 0) return { firstName: '', lastName: '' };
    if (parts.length === 1) return { firstName: parts[0], lastName: '' };
    return {
      firstName: parts[0],
      lastName: parts.slice(1).join(' ')
    };
  }

  function getFormFields(root = document) {
    const fields = [];

    if (root === document) {
      const rawInputs = root.querySelectorAll('input, textarea, select');
      const shadowHosts = Array.from(root.querySelectorAll('*')).filter(el => el.shadowRoot).length;
      console.log('[FormFiller] Raw — inputs/textarea/select:', rawInputs.length, 'Shadow hosts:', shadowHosts);
      if (rawInputs.length > 0) {
        const sample = Array.from(rawInputs).slice(0, 3).map(el => ({
          tag: el.tagName,
          type: el.type,
          name: el.getAttribute('name'),
          id: el.getAttribute('id'),
          placeholder: el.getAttribute('placeholder'),
          'aria-label': el.getAttribute('aria-label'),
          'aria-labelledby': el.getAttribute('aria-labelledby'),
          class: el.className?.slice(0, 60)
        }));
        console.log('[FormFiller] Sample raw fields:', sample);
      }
    }

    const inputs = root.querySelectorAll(
      'input:not([type="hidden"]):not([type="submit"]):not([type="button"]):not([type="reset"]):not([type="checkbox"]):not([type="radio"]), textarea'
    );
    inputs.forEach((el) => {
      const sources = getFieldTexts(el);
      const detected = detectFieldType(sources);
      if (detected.length > 0) {
        fields.push({ el, sources, detected, type: 'text' });
      }
    });

    const selects = root.querySelectorAll('select');
    selects.forEach((el) => {
      const sources = getFieldTexts(el);
      const detected = detectFieldType(sources);
      if (detected.length > 0) {
        fields.push({ el, sources, detected, type: 'select' });
      }
    });

    const radios = root.querySelectorAll('input[type="radio"]');
    const radioGroups = new Map();
    radios.forEach((el) => {
      const name = el.getAttribute('name') || '';
      if (!radioGroups.has(name)) {
        radioGroups.set(name, []);
      }
      radioGroups.get(name).push(el);
    });
    radioGroups.forEach((group) => {
      const sources = getFieldTexts(group[0]);
      const detected = detectFieldType(sources);
      if (detected.length > 0) {
        fields.push({ el: group, sources, detected, type: 'radio' });
      }
    });

    for (const el of root.querySelectorAll('*')) {
      if (el.shadowRoot) {
        fields.push(...getFormFields(el.shadowRoot));
      }
    }

    return fields;
  }

  function setNativeValue(element, value) {
    const tag = element.tagName.toLowerCase();
    const nativeSetter = tag === 'input'
      ? Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')
      : tag === 'textarea'
        ? Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value')
        : null;
    if (nativeSetter && nativeSetter.set) {
      nativeSetter.set.call(element, value);
    } else {
      element.value = value;
    }
    element.dispatchEvent(new Event('input', { bubbles: true, cancelable: true }));
    element.dispatchEvent(new Event('change', { bubbles: true, cancelable: true }));
    element.dispatchEvent(new Event('blur', { bubbles: true }));

    if (tag === 'input' || tag === 'textarea') {
      const reactKey = Object.keys(element).find(
        (k) => k.startsWith('__reactProps') || k.startsWith('__reactEventHandlers')
      );
      if (reactKey) {
        const reactFiber = element[reactKey];
        if (reactFiber) {
          const nativeEvent = new Event('input', { bubbles: true });
          Object.defineProperty(nativeEvent, 'target', { value: element });
          if (reactFiber.onChange) {
            reactFiber.onChange({ target: element, currentTarget: element });
          }
          if (reactFiber.onInput) {
            reactFiber.onInput({ target: element, currentTarget: element });
          }
        }
      }

      const vueInstance = element.__vue__ || element._vnode;
      if (vueInstance) {
        element.dispatchEvent(new CustomEvent('input', { detail: value }));
      }
    }
  }

  function getFieldValue(fieldType, profile) {
    const map = {
      firstName: profile.firstName,
      lastName: profile.lastName,
      fullName: profile.fullName || [profile.firstName, profile.lastName].filter(Boolean).join(' '),
      email: profile.email,
      phone: profile.phone,
      address: profile.address,
      city: profile.city,
      country: profile.country,
      university: profile.university,
      faculty: profile.faculty,
      gpa: profile.gpa,
      graduationYear: profile.graduationYear,
      linkedin: profile.linkedin,
      github: profile.github,
      portfolio: profile.portfolio,
      cv: profile.cv,
      gender: profile.gender,
      dateOfBirth: profile.dateOfBirth,
      nationality: profile.nationality,
      idNumber: profile.idNumber,
      arabicName: profile.arabicName,
      major: profile.major
    };
    if (map[fieldType] !== undefined && map[fieldType]) return map[fieldType];
    if (profile[fieldType]) return profile[fieldType];
    const noSep = fieldType.replace(/[_\s]+/g, '');
    if (profile[noSep]) return profile[noSep];
    const camel = fieldType.replace(/[_\s]+([a-z])/g, (_, c) => c.toUpperCase());
    if (profile[camel]) return profile[camel];
    for (const key of Object.keys(profile)) {
      if (key.length >= 3 && (fieldType.includes(key) || key.includes(fieldType))) {
        return profile[key];
      }
    }
    return '';
  }

  function fillField(field, profile) {
    const primaryType = field.detected[0].fieldType;
    let value = getFieldValue(primaryType, profile);

    if (field.type === 'radio') {
      if (!value) return false;
      const lowerValue = value.toLowerCase();
      for (const radio of field.el) {
        const parentText = radio.parentElement?.textContent?.trim().toLowerCase() || '';
        const radioVal = radio.getAttribute('value')?.toLowerCase() || '';
        if (parentText.includes(lowerValue) || radioVal.includes(lowerValue) ||
            (lowerValue.includes(parentText) && parentText.length > 0)) {
          radio.checked = true;
          radio.dispatchEvent(new Event('change', { bubbles: true }));
          radio.dispatchEvent(new Event('click', { bubbles: true }));
          return true;
        }
      }
      return false;
    }

    if (field.type === 'select') {
      if (!value) return false;
      const options = Array.from(field.el.options);
      const lowerValue = value.toLowerCase();
      for (const opt of options) {
        if (opt.text.toLowerCase().includes(lowerValue) ||
            opt.value.toLowerCase().includes(lowerValue)) {
          field.el.value = opt.value;
          field.el.dispatchEvent(new Event('change', { bubbles: true }));
          field.el.dispatchEvent(new Event('input', { bubbles: true }));
          return true;
        }
      }
      return false;
    }

    if (primaryType === 'fullName' && profile.firstName && profile.lastName) {
      value = [profile.firstName, profile.lastName].filter(Boolean).join(' ');
    } else if ((primaryType === 'firstName' || primaryType === 'lastName') && !value && profile.fullName) {
      const split = smartNameSplit(profile.fullName);
      value = primaryType === 'firstName' ? split.firstName : split.lastName;
    }

    if (!value) return false;

    setNativeValue(field.el, value);
    field.el.setAttribute('data-internfilled', 'true');
    return true;
  }

  function highlightEmptyFields(fields, filledFields) {
    fields.forEach((field) => {
      if (field.type === 'radio') return;
      const isFilled = filledFields.has(field.el);
      if (!isFilled && field.el.type !== 'hidden') {
        field.el.style.backgroundColor = '#fff9c4';
        field.el.style.outline = '2px solid #fdd835';
        field.el.setAttribute('data-internfill-empty', 'true');
      }
    });
  }

  function fillForm(profile) {
    const fields = getFormFields();
    const filled = new Set();
    let filledCount = 0;

    if (fields.length === 0) {
      console.warn('[FormFiller] No form fields detected on this page.');
      return { filled: 0, total: 0 };
    }

    console.log(
      '[FormFiller] Detected fields:',
      fields.map(f => ({
        type: f.detected[0].fieldType,
        sources: f.sources.map(s => ({ text: s.text.slice(0, 40), from: s.source })),
        el: `<${f.el.tagName?.toLowerCase?.() || 'radio-group'}>`
      }))
    );

    fields.forEach((field) => {
      if (field.type === 'radio') return;
      if (fillField(field, profile)) {
        filled.add(field.el);
        filledCount++;
      } else {
        const pt = field.detected[0].fieldType;
        console.log(`[InternFill] Skipped "${pt}" — no matching profile value`);
      }
    });

    const radioFields = fields.filter((f) => f.type === 'radio');
    radioFields.forEach((field) => {
      if (fillField(field, profile)) {
        filledCount++;
      }
    });

    highlightEmptyFields(fields, filled);

    console.log(`[InternFill] Filled ${filledCount} / ${fields.length} fields`);
    return { filled: filledCount, total: fields.length };
  }

  function getFieldData() {
    const fields = getFormFields();
    return fields.map((f) => ({
      type: f.detected[0]?.fieldType || 'unknown',
      label: (f.sources[0]?.text || '').slice(0, 60),
      detected: f.detected.map((d) => d.fieldType),
      isFilled: f.type === 'radio'
        ? f.el.some((r) => r.checked)
        : f.el.value?.length > 0
    }));
  }

  function getFieldsForCopy() {
    const fields = getFormFields();
    const seen = new Set();
    return fields
      .filter((f) => {
        const key = f.detected[0]?.fieldType || f.sources[0]?.text;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      })
      .map((f) => ({
        type: f.detected[0]?.fieldType || 'unknown',
        label: (f.sources[0]?.text || '').slice(0, 60)
      }));
  }

  chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    switch (request.action) {
      case 'fillForm':
        const result = fillForm(request.profile);
        sendResponse(result);
        break;
      case 'getFieldData':
        sendResponse({ fields: getFieldData() });
        break;
      case 'getFieldsForCopy':
        sendResponse({ fields: getFieldsForCopy() });
        break;
      case 'getFormFieldCount':
        const countFields = getFormFields();
        const txtInputCount = countFields.filter(f => f.type === 'text' && f.el.tagName !== 'TEXTAREA').length;
        const taCount = countFields.filter(f => f.type === 'text' && f.el.tagName === 'TEXTAREA').length;
        const selCount = countFields.filter(f => f.type === 'select').length;
        const radCount = countFields.filter(f => f.type === 'radio').length;
        sendResponse({ inputs: txtInputCount, selects: selCount, textareas: taCount, radios: radCount });
        break;
    }
  });

  console.log('[FormFiller] Content script loaded');
})();

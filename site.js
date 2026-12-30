const menu = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#site-navigation');

if (menu && navigation) {
  menu.hidden = false;
  menu.closest('.site-header').setAttribute('data-menu-ready', '');

  function setMenuOpen(open) {
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'メニューを閉じる' : 'メニューを開く');
    navigation.toggleAttribute('data-open', open);
  }

  menu.addEventListener('click', () => {
    setMenuOpen(menu.getAttribute('aria-expanded') !== 'true');
  });

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !document.querySelector('dialog[open]') && navigation.hasAttribute('data-open')) {
      setMenuOpen(false);
      if (menu.getClientRects().length) menu.focus();
    }
  });
}

const video = document.querySelector('#product-video');
const play = document.querySelector('#play-video');

if (video && play) {
  const label = play.querySelector('.play-label');

  function syncPlaybackButton() {
    const playing = !video.paused && !video.ended;
    label.textContent = playing ? '紹介動画を一時停止' : '紹介動画を再生';
    play.toggleAttribute('data-playing', playing);
  }

  for (const event of ['play', 'pause', 'ended']) {
    video.addEventListener(event, syncPlaybackButton);
  }

  play.addEventListener('click', async () => {
    if (!video.paused && !video.ended) {
      video.pause();
      return;
    }

    try {
      await video.play();
    } catch (error) {
      if (error.name !== 'AbortError') video.focus({preventScroll: true});
    }
  });

  syncPlaybackButton();
  play.hidden = false;
}

for (const previewLink of document.querySelectorAll('[data-image-preview]')) {
  const preview = document.getElementById(previewLink.dataset.imagePreview);
  if (typeof preview?.showModal !== 'function') continue;

  previewLink.setAttribute('aria-haspopup', 'dialog');

  previewLink.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();

    const imageContainer = preview.querySelector('[data-preview-image]');
    if (imageContainer) {
      const title = previewLink.dataset.previewTitle;
      const image = new Image();
      image.alt = previewLink.querySelector('img')?.alt || title;
      image.src = previewLink.href;
      preview.querySelector('.image-preview-header strong').textContent = title;
      imageContainer.replaceChildren(image);
    }

    preview.showModal();
    preview.addEventListener('close', () => previewLink.focus({preventScroll: true}), {once: true});
  });
}

const form = document.querySelector('#contact-form');

if (form) {
  const status = document.querySelector('#form-status');
  const topic = form.elements.namedItem('topic');
  const message = form.elements.namedItem('message');
  let insertedExample = topic.selectedOptions[0]?.dataset.message ?? '';

  form.addEventListener('invalid', ({target: field}) => {
    const {valueMissing, typeMismatch, tooLong} = field.validity;

    if (valueMissing) {
      field.setCustomValidity(field.dataset.requiredMessage);
    } else if (typeMismatch) {
      field.setCustomValidity('メールアドレスの形式を確認してください。');
    } else if (tooLong) {
      field.setCustomValidity(`${field.maxLength}文字以内で入力してください。`);
    }
  }, true);

  for (const event of ['input', 'change']) {
    form.addEventListener(event, ({target: field}) => {
      if (field.willValidate) field.setCustomValidity('');
    });
  }

  topic.addEventListener('change', () => {
    if (message.value.trim() && message.value !== insertedExample) return;
    insertedExample = topic.selectedOptions[0]?.dataset.message ?? '';
    message.value = insertedExample;
    message.setCustomValidity('');
  });

  const returnUrl = new URL(location.href);

  if (returnUrl.protocol === 'file:') {
    form.addEventListener('submit', event => {
      event.preventDefault();
      status.textContent = 'こちらはローカルプレビューです。お問い合わせは公開されたサイトから送信できます。';
      status.hidden = false;
    });
  } else {
    if (returnUrl.searchParams.has('contact-sent')) {
      status.textContent = 'お問い合わせを受け付けました。ご連絡ありがとうございます。';
      status.hidden = false;
      returnUrl.searchParams.delete('contact-sent');
      history.replaceState(null, '', returnUrl);
    }

    returnUrl.searchParams.set('contact-sent', '1');
    returnUrl.hash = 'contact';
    const next = document.createElement('input');
    next.type = 'hidden';
    next.name = '_next';
    next.value = returnUrl.href;
    form.append(next);
  }
}

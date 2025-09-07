// quotes.js — robust, fallback, creates a refresh button if missing
(function () {
  const QUOTES = [
    "Technology should improve your life, not become your life.",
    "The best time to disconnect is when you feel you can't.",
    "Your attention is your most valuable asset. Invest it wisely.",
    "Quality time offline leads to quality time online.",
    "Focus on what matters. Everything else is just noise.",
    "Digital minimalism: Less but better.",
    "True productivity comes from intentional choices, not constant connectivity.",
    "Take breaks from technology to reconnect with yourself.",
    "Mindful browsing creates meaningful experiences.",
    "Your phone is a tool, not a master.",
    "Present moments are more important than digital ones.",
    "Curate your digital life like you would curate your physical space.",
    "Connection should enhance, not replace, human interaction.",
    "The goal is not to do more, but to do what matters.",
    "Digital wellness is about balance, not perfection.",
    "Choose depth over breadth in your online activities.",
    "Your time is limited. Use it consciously.",
    "Small breaks from screens can lead to big breakthroughs.",
    "The most connected people are often the most disconnected from themselves.",
    "Technology serves us best when we use it intentionally."
  ];

  function getRandomQuote() {
    return QUOTES[Math.floor(Math.random() * QUOTES.length)];
  }

  function findQuoteElement() {
    // try several common IDs/selectors to be resilient
    return document.getElementById('motivational-quote')
      || document.getElementById('quoteText')
      || document.querySelector('.motivational-quote')
      || null;
  }

  function ensureDomReady(fn) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', fn);
    } else {
      fn();
    }
  }

  ensureDomReady(() => {
    console.log('quotes.js: DOM ready');

    let quoteEl = findQuoteElement();

    // If not present, create a small unobtrusive container at top of body (fallback)
    if (!quoteEl) {
      console.warn('quotes.js: #motivational-quote not found — creating fallback element.');
      const container = document.createElement('div');
      container.id = 'motivational-quote';
      container.style.cssText = 'padding:10px; font-style:italic; text-align:center; background:transparent;';
      // insert at top so it's visible for debugging
      document.body.insertBefore(container, document.body.firstChild);
      quoteEl = container;
    }

    function showQuote() {
      quoteEl.textContent = getRandomQuote();
      // small fade effect if CSS provides it
      quoteEl.style.opacity = 0;
      requestAnimationFrame(() => {
        quoteEl.style.transition = 'opacity 360ms ease';
        quoteEl.style.opacity = 1;
      });
    }

    // show initial quote
    showQuote();

    // wire up refresh button if present (try multiple ids)
    const btn = document.getElementById('newQuote') || document.getElementById('newQuoteBtn');
    if (btn) {
      btn.addEventListener('click', showQuote);
    } else {
      // if no button exists, create a small "New Quote" button nearby (non-intrusive)
      const smallBtn = document.createElement('button');
      smallBtn.type = 'button';
      smallBtn.textContent = 'New Quote';
      smallBtn.style.cssText = 'margin-left:10px;padding:4px 8px;font-size:0.9rem;cursor:pointer;';
      quoteEl.insertAdjacentElement('afterend', smallBtn);
      smallBtn.addEventListener('click', showQuote);
    }

    // expose helper for dev console testing
    window.__fostera_getRandomQuote = getRandomQuote;
    console.log('quotes.js loaded — quote displayed.');
  });
})();

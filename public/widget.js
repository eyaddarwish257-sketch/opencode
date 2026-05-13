;(function () {
  'use strict'

  var TEAM_ID = null
  var WIDGET_URL = null

  function init(config) {
    TEAM_ID = config.teamId
    WIDGET_URL = config.widgetUrl || 'https://your-app.vercel.app/widget'

    if (!TEAM_ID) {
      console.error('[SupportAI] teamId is required')
      return
    }

    injectStyles()
    injectWidget()
  }

  function injectStyles() {
    var css = document.createElement('style')
    css.textContent = `
      .supportai-widget-container {
        position: fixed;
        bottom: 20px;
        right: 20px;
        z-index: 999999;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      }
      .supportai-widget-btn {
        width: 56px;
        height: 56px;
        border-radius: 50%;
        background: linear-gradient(135deg, #2563eb, #1d4ed8);
        border: none;
        cursor: pointer;
        box-shadow: 0 4px 20px rgba(37, 99, 235, 0.3);
        display: flex;
        align-items: center;
        justify-content: center;
        transition: all 0.2s ease;
      }
      .supportai-widget-btn:hover {
        transform: scale(1.05);
        box-shadow: 0 6px 25px rgba(37, 99, 235, 0.4);
      }
      .supportai-widget-btn svg {
        width: 24px;
        height: 24px;
        color: white;
      }
      .supportai-widget-iframe {
        position: absolute;
        bottom: 70px;
        right: 0;
        width: 380px;
        height: 520px;
        border: none;
        border-radius: 16px;
        box-shadow: 0 10px 40px rgba(0, 0, 0, 0.15);
        overflow: hidden;
        background: white;
        animation: supportaiFadeIn 0.2s ease;
      }
      @keyframes supportaiFadeIn {
        from {
          opacity: 0;
          transform: translateY(10px) scale(0.95);
        }
        to {
          opacity: 1;
          transform: translateY(0) scale(1);
        }
      }
      @media (max-width: 480px) {
        .supportai-widget-iframe {
          width: 100vw;
          height: 100vh;
          bottom: 0;
          right: 0;
          border-radius: 0;
          position: fixed;
        }
      }
    `
    document.head.appendChild(css)
  }

  function injectWidget() {
    var container = document.createElement('div')
    container.className = 'supportai-widget-container'
    container.innerHTML = `
      <div class="supportai-widget-iframe" id="supportai-widget-frame" style="display:none">
        <iframe src="${WIDGET_URL}?teamId=${TEAM_ID}" width="100%" height="100%" frameborder="0"></iframe>
      </div>
      <button class="supportai-widget-btn" id="supportai-widget-btn">
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
        </svg>
      </button>
    `

    document.body.appendChild(container)

    var btn = document.getElementById('supportai-widget-btn')
    var frame = document.getElementById('supportai-widget-frame')
    var isOpen = false

    btn.addEventListener('click', function () {
      isOpen = !isOpen
      frame.style.display = isOpen ? 'block' : 'none'
      btn.innerHTML = isOpen
        ? '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>'
        : '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>'
    })
  }

  window.SupportAI = { init: init }
})()

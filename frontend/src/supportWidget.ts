// Кнопка поддержки (support-bot → Telegram). Без ключа в frontend/.env не подключается.
const key = import.meta.env.VITE_SUPPORT_WIDGET_KEY as string | undefined
const base = (import.meta.env.VITE_SUPPORT_BASE_URL as string | undefined) || 'https://support.web-taklifnoma.uz'

if (key) {
  const script = document.createElement('script')
  script.src = `${base}/widget.js`
  script.async = true
  script.dataset.key = key
  document.body.appendChild(script)
}

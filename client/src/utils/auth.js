export function hasVisitorSession() {
  const widgetId = localStorage.getItem("taskapp_active_widget_id");

  return Boolean(
    widgetId && localStorage.getItem(`widget_visitor_token_${widgetId}`),
  );
}
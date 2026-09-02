import { useEffect, useRef, useState } from "react";

export default function EmbedWidget({ scriptUrl, onAuthenticated }) {
  const hostRef = useRef(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!scriptUrl) {
      setError(
        "This page needs a Widget Platform script URL before it can load.",
      );
      return undefined;
    }

    const widgetId = new URL(scriptUrl).searchParams.get("id");
    if (!widgetId) {
      setError("The Widget Platform script URL needs an id query parameter.");
      return undefined;
    }

    const handleAuthenticated = (event) => {
      const {
        widgetId: authenticatedWidgetId,
        visitor,
        visitorId,
        email,
        token,
      } = event.detail ?? {};
      const authenticatedVisitorId = visitor?.id ?? visitorId;
      const authenticatedToken =
        token ?? localStorage.getItem(`widget_visitor_token_${widgetId}`);
      const authenticatedEmail = visitor?.email ?? email;

      if (
        (authenticatedWidgetId && authenticatedWidgetId !== widgetId) ||
        !authenticatedVisitorId ||
        !authenticatedToken
      )
        return;

      localStorage.setItem("taskapp_active_widget_id", widgetId);
      onAuthenticated?.({
        visitor: {
          ...visitor,
          id: authenticatedVisitorId,
          email: authenticatedEmail,
        },
        token: authenticatedToken,
      });
    };

    window.addEventListener(
      "widget-visitor-authenticated",
      handleAuthenticated,
    );

    const host = hostRef.current;
    host?.replaceChildren();

    const script = document.createElement("script");
    script.src = scriptUrl;
    script.async = true;
    script.onerror = () =>
      setError("Unable to load the authentication widget.");
    host?.appendChild(script);
    return () => {
      window.removeEventListener(
        "widget-visitor-authenticated",
        handleAuthenticated,
      );
      script.remove();
      host?.replaceChildren();
    };
  }, [scriptUrl, onAuthenticated]);

  return (
    <div>
      {error && (
        <p className="alert alert-danger" role="alert">
          {error}
        </p>
      )}
      <div
        ref={hostRef}
        className="embedded-widget-host d-flex flex-column align-items-center"
      />
    </div>
  );
}

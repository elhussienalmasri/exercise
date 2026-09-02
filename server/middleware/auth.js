import pool from "../lib/db.js";
import { getMockVisitor } from "../lib/mockAuth.js";

const getWidgetPlatformBaseUrl = () => {
  try {
    return new URL(process.env.WIDGET_PLATFORM_URL).origin;
  } catch {
    return null;
  }
};

export const requireVisitor = async (req, res, next) => {
  const authorization = req.get("authorization");
  const widgetId = req.get("x-widget-id");

  if (!authorization?.startsWith("Bearer ")) {
    return res.status(401).json({ success: false, message: "A Widget Platform visitor token is required." });
  }

  const mockVisitor = getMockVisitor(authorization.slice("Bearer ".length));
  if (mockVisitor) {
    req.visitor = { id: mockVisitor.id, email: mockVisitor.email, isMock: true };
    return next();
  }

  if (!widgetId) {
    return res.status(400).json({ success: false, message: "An X-Widget-Id header is required." });
  }

  const widgetPlatformBaseUrl = getWidgetPlatformBaseUrl();
  if (!widgetPlatformBaseUrl) {
    return res.status(500).json({ success: false, message: "Widget Platform URL is not configured." });
  }

  try {
    const widgetResponse = await fetch(
      `${widgetPlatformBaseUrl}/widgets/${encodeURIComponent(widgetId)}/me`,
      { headers: { Authorization: authorization } },
    );

    if (!widgetResponse.ok) {
      return res.status(401).json({ success: false, message: "The Widget Platform visitor token is invalid or expired." });
    }

    const { visitor } = await widgetResponse.json();
    if (!visitor?.id) {
      return res.status(401).json({ success: false, message: "Widget Platform did not return a valid visitor." });
    }

    req.visitor = {
      id: visitor.id,
      tenantId: visitor.tenantId ?? null,
      widgetId: visitor.widgetId ?? widgetId,
    };
    return next();
  } catch {
    return res.status(401).json({ success: false, message: "Unable to verify the Widget Platform visitor token." });
  }
};

export const requireRegisteredVisitor = async (req, res, next) => {
  try {
    const { rowCount } = await pool.query("SELECT 1 FROM visitor WHERE id = $1", [req.visitor.id]);

    if (rowCount === 0) {
      return res.status(403).json({ success: false, message: "Your account is signed in, but your profile was not saved in the system. Please sign up again." });
    }

    return next();
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
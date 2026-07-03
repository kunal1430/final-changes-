import { useState } from "react";

import AdminLayout from "../layouts/AdminLayout";
import AdminPageHeader from "../components/AdminPageHeader";
import AdminMediaSelectorModal from "../components/AdminMediaSelectorModal";

import {
  AdminButton,
  AdminSelect,
  AdminFormField,
} from "../components/common";

import {
  readAdminStorage,
  writeAdminStorage,
} from "../utils/adminStorage";

const ADMIN_SETTINGS_STORAGE_KEY = "exclusive_admin_system_settings";

const defaultSettings = {
  general: {
    websiteName: "Exclusive",
    websiteLogo: "",
    favicon: "",
    defaultLanguage: "English",
    defaultCurrency: "USD",
    defaultCountry: "India",
    timezone: "Asia/Kolkata",
    supportEmail: "support@example.com",
    supportPhone: "",
    maintenanceMode: "No",
    maintenanceMessage: "",
  },
  email: {
    smtpHost: "",
    smtpPort: "",
    smtpUsername: "",
    smtpPassword: "",
    fromEmail: "",
    fromName: "Exclusive",
    encryptionType: "TLS",
  },
  upload: {
    maxImageUploadSize: "5",
    maxDocumentUploadSize: "10",
    allowedImageTypes: "JPG, PNG, WEBP, SVG",
    allowedDocumentTypes: "PDF, DOCX, XLSX, CSV",
    storageType: "Local",
    cdnBaseUrl: "",
  },
  b2b: {
    enableCart: "Yes",
    enableWishlist: "Yes",
    enableRFQ: "Yes",
    enableDirectOrder: "No",
    showPriceToGuestUsers: "No",
    showPriceToLoggedInUsers: "Yes",
    defaultQuoteValidityDays: "15",
    defaultMOQMessage: "Minimum order quantity may apply.",
    approvalRequiredForOrders: "Yes",
    approvalRequiredForRFQs: "No",
    customerRegistrationApprovalRequired: "Yes",
  },
};

const yesNoOptions = ["Yes", "No"];
const encryptionOptions = ["None", "SSL", "TLS"];
const storageTypeOptions = ["Local", "S3", "Cloudinary"];
const currencyOptions = ["USD", "INR", "EUR"];
const languageOptions = ["English", "Hindi", "Kannada"];
const countryOptions = ["India", "United States", "Germany", "United Kingdom"];

const timezoneOptions = [
  "Asia/Kolkata",
  "UTC",
  "America/New_York",
  "Europe/London",
];

const normalizeSettings = (settings) => {
  return {
    general: {
      ...defaultSettings.general,
      ...(settings?.general || {}),
    },
    email: {
      ...defaultSettings.email,
      ...(settings?.email || {}),
    },
    upload: {
      ...defaultSettings.upload,
      ...(settings?.upload || {}),
    },
    b2b: {
      ...defaultSettings.b2b,
      ...(settings?.b2b || {}),
    },
  };
};

const getStoredSettings = () => {
  return readAdminStorage(
    ADMIN_SETTINGS_STORAGE_KEY,
    defaultSettings,
    normalizeSettings
  );
};

const saveStoredSettings = (settings) => {
  writeAdminStorage(ADMIN_SETTINGS_STORAGE_KEY, settings);
};

const AdminSettings = () => {
  const [activeTab, setActiveTab] = useState("general");
  const [settingsData, setSettingsData] = useState(getStoredSettings);
  const [mediaSelectorTarget, setMediaSelectorTarget] = useState(null);

  const [message, setMessage] = useState({
    type: "",
    text: "",
  });

  const updateSettingsField = (sectionName, fieldName, value) => {
    setSettingsData((currentSettings) => ({
      ...currentSettings,
      [sectionName]: {
        ...(currentSettings[sectionName] || {}),
        [fieldName]: value,
      },
    }));
  };

  const validateSettings = () => {
    if (!settingsData.general.websiteName.trim()) {
      return "Website name is required.";
    }

    if (!settingsData.general.supportEmail.trim()) {
      return "Support email is required.";
    }

    if (
      settingsData.general.supportEmail &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(settingsData.general.supportEmail)
    ) {
      return "Support email is invalid.";
    }

    if (
      settingsData.email.fromEmail &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(settingsData.email.fromEmail)
    ) {
      return "From email is invalid.";
    }

    if (
      settingsData.upload.maxImageUploadSize &&
      Number(settingsData.upload.maxImageUploadSize) <= 0
    ) {
      return "Max image upload size should be greater than 0.";
    }

    if (
      settingsData.upload.maxDocumentUploadSize &&
      Number(settingsData.upload.maxDocumentUploadSize) <= 0
    ) {
      return "Max document upload size should be greater than 0.";
    }

    if (
      settingsData.b2b.defaultQuoteValidityDays &&
      Number(settingsData.b2b.defaultQuoteValidityDays) <= 0
    ) {
      return "Default quote validity days should be greater than 0.";
    }

    return "";
  };

  const handleSaveSettings = () => {
    const validationError = validateSettings();

    if (validationError) {
      setMessage({
        type: "error",
        text: validationError,
      });
      return;
    }

    const normalizedSettings = normalizeSettings(settingsData);

    saveStoredSettings(normalizedSettings);
    setSettingsData(normalizedSettings);

    setMessage({
      type: "success",
      text: "Settings saved successfully.",
    });
  };

  const handleResetChanges = () => {
    setSettingsData(getStoredSettings());

    setMessage({
      type: "success",
      text: "Unsaved changes reset.",
    });
  };

  const handleSendTestEmail = () => {
    if (!settingsData.email.smtpHost.trim()) {
      setMessage({
        type: "error",
        text: "SMTP host is required before sending test email.",
      });
      return;
    }

    if (!settingsData.email.fromEmail.trim()) {
      setMessage({
        type: "error",
        text: "From email is required before sending test email.",
      });
      return;
    }

    alert("Test email flow will be connected after backend email API is added.");
  };

  const handleSelectMedia = (mediaFile) => {
    if (mediaSelectorTarget === "websiteLogo") {
      updateSettingsField("general", "websiteLogo", mediaFile.fileUrl);
    }

    if (mediaSelectorTarget === "favicon") {
      updateSettingsField("general", "favicon", mediaFile.fileUrl);
    }

    setMediaSelectorTarget(null);
  };

  const renderMediaField = ({ label, value, fieldName, placeholder }) => {
    return (
      <label className="admin-form-field admin-form-field--wide">
        <span>{label}</span>

        <div className="admin-media-field">
          <input
            type="text"
            value={value || ""}
            onChange={(event) =>
              updateSettingsField("general", fieldName, event.target.value)
            }
            placeholder={placeholder}
          />

          <AdminButton
            variant="secondary"
            onClick={() => setMediaSelectorTarget(fieldName)}
          >
            Select
          </AdminButton>
        </div>

        {value && (
          <div className="admin-media-field-preview">
            <img src={value} alt={label} />
          </div>
        )}
      </label>
    );
  };

  return (
    <AdminLayout>
      <AdminPageHeader
        title="System Settings"
        subtitle="Configure website defaults, email settings, upload restrictions, storage, and B2B platform behavior."
        breadcrumbs={[{ label: "System Settings" }]}
        actionText="Save Settings"
        onAction={handleSaveSettings}
      />

      <section className="admin-panel-card">
        <div className="admin-form-tabs">
          {[
            ["general", "General Settings"],
            ["email", "Email Settings"],
            ["upload", "File Upload Settings"],
            ["b2b", "B2B Settings"],
          ].map(([tabKey, tabLabel]) => (
            <button
              key={tabKey}
              type="button"
              className={activeTab === tabKey ? "admin-form-tab--active" : ""}
              onClick={() => setActiveTab(tabKey)}
            >
              {tabLabel}
            </button>
          ))}
        </div>

        {message.text && (
          <p className={`admin-form-message admin-form-message--${message.type}`}>
            {message.text}
          </p>
        )}

        {activeTab === "general" && (
          <div className="admin-form-section">
            <h2>General Settings</h2>

            <div className="admin-form-grid">
              <AdminFormField
                label="Website Name"
                required
                value={settingsData.general.websiteName}
                onChange={(value) =>
                  updateSettingsField("general", "websiteName", value)
                }
                placeholder="Website name"
              />

              <AdminFormField
                label="Support Email"
                type="email"
                required
                value={settingsData.general.supportEmail}
                onChange={(value) =>
                  updateSettingsField("general", "supportEmail", value)
                }
                placeholder="support@example.com"
              />

              {renderMediaField({
                label: "Website Logo",
                value: settingsData.general.websiteLogo,
                fieldName: "websiteLogo",
                placeholder: "Select or paste logo URL",
              })}

              {renderMediaField({
                label: "Favicon",
                value: settingsData.general.favicon,
                fieldName: "favicon",
                placeholder: "Select or paste favicon URL",
              })}

              <AdminSelect
                label="Default Language"
                value={settingsData.general.defaultLanguage}
                onChange={(value) =>
                  updateSettingsField("general", "defaultLanguage", value)
                }
                options={languageOptions}
              />

              <AdminSelect
                label="Default Currency"
                value={settingsData.general.defaultCurrency}
                onChange={(value) =>
                  updateSettingsField("general", "defaultCurrency", value)
                }
                options={currencyOptions}
              />

              <AdminSelect
                label="Default Country"
                value={settingsData.general.defaultCountry}
                onChange={(value) =>
                  updateSettingsField("general", "defaultCountry", value)
                }
                options={countryOptions}
              />

              <AdminSelect
                label="Timezone"
                value={settingsData.general.timezone}
                onChange={(value) =>
                  updateSettingsField("general", "timezone", value)
                }
                options={timezoneOptions}
              />

              <AdminFormField
                label="Support Phone"
                value={settingsData.general.supportPhone}
                onChange={(value) =>
                  updateSettingsField("general", "supportPhone", value)
                }
                placeholder="Support phone"
              />

              <AdminSelect
                label="Maintenance Mode"
                value={settingsData.general.maintenanceMode}
                onChange={(value) =>
                  updateSettingsField("general", "maintenanceMode", value)
                }
                options={yesNoOptions}
              />

              <AdminFormField
                label="Maintenance Message"
                type="textarea"
                className="admin-form-field--wide"
                value={settingsData.general.maintenanceMessage}
                onChange={(value) =>
                  updateSettingsField("general", "maintenanceMessage", value)
                }
                placeholder="Website is under maintenance."
              />
            </div>
          </div>
        )}

        {activeTab === "email" && (
          <div className="admin-form-section">
            <div className="admin-form-section__header">
              <div>
                <h2>Email Settings</h2>
                <p>Configure SMTP credentials and sender identity.</p>
              </div>

              <AdminButton variant="secondary" onClick={handleSendTestEmail}>
                Send Test Email
              </AdminButton>
            </div>

            <div className="admin-form-grid">
              <AdminFormField
                label="SMTP Host"
                value={settingsData.email.smtpHost}
                onChange={(value) =>
                  updateSettingsField("email", "smtpHost", value)
                }
                placeholder="smtp.example.com"
              />

              <AdminFormField
                label="SMTP Port"
                type="number"
                value={settingsData.email.smtpPort}
                onChange={(value) =>
                  updateSettingsField("email", "smtpPort", value)
                }
                placeholder="587"
              />

              <AdminFormField
                label="SMTP Username"
                value={settingsData.email.smtpUsername}
                onChange={(value) =>
                  updateSettingsField("email", "smtpUsername", value)
                }
                placeholder="SMTP username"
              />

              <AdminFormField
                label="SMTP Password"
                type="password"
                value={settingsData.email.smtpPassword}
                onChange={(value) =>
                  updateSettingsField("email", "smtpPassword", value)
                }
                placeholder="SMTP password"
              />

              <AdminFormField
                label="From Email"
                type="email"
                value={settingsData.email.fromEmail}
                onChange={(value) =>
                  updateSettingsField("email", "fromEmail", value)
                }
                placeholder="no-reply@example.com"
              />

              <AdminFormField
                label="From Name"
                value={settingsData.email.fromName}
                onChange={(value) =>
                  updateSettingsField("email", "fromName", value)
                }
                placeholder="Exclusive"
              />

              <AdminSelect
                label="Encryption Type"
                value={settingsData.email.encryptionType}
                onChange={(value) =>
                  updateSettingsField("email", "encryptionType", value)
                }
                options={encryptionOptions}
              />
            </div>
          </div>
        )}

        {activeTab === "upload" && (
          <div className="admin-form-section">
            <h2>File Upload Settings</h2>

            <div className="admin-form-grid">
              <AdminFormField
                label="Max Image Upload Size (MB)"
                type="number"
                value={settingsData.upload.maxImageUploadSize}
                onChange={(value) =>
                  updateSettingsField("upload", "maxImageUploadSize", value)
                }
              />

              <AdminFormField
                label="Max Document Upload Size (MB)"
                type="number"
                value={settingsData.upload.maxDocumentUploadSize}
                onChange={(value) =>
                  updateSettingsField("upload", "maxDocumentUploadSize", value)
                }
              />

              <AdminFormField
                label="Allowed Image Types"
                className="admin-form-field--wide"
                value={settingsData.upload.allowedImageTypes}
                onChange={(value) =>
                  updateSettingsField("upload", "allowedImageTypes", value)
                }
                placeholder="JPG, PNG, WEBP, SVG"
              />

              <AdminFormField
                label="Allowed Document Types"
                className="admin-form-field--wide"
                value={settingsData.upload.allowedDocumentTypes}
                onChange={(value) =>
                  updateSettingsField("upload", "allowedDocumentTypes", value)
                }
                placeholder="PDF, DOCX, XLSX, CSV"
              />

              <AdminSelect
                label="Storage Type"
                value={settingsData.upload.storageType}
                onChange={(value) =>
                  updateSettingsField("upload", "storageType", value)
                }
                options={storageTypeOptions}
              />

              <AdminFormField
                label="CDN Base URL"
                className="admin-form-field--wide"
                value={settingsData.upload.cdnBaseUrl}
                onChange={(value) =>
                  updateSettingsField("upload", "cdnBaseUrl", value)
                }
                placeholder="https://cdn.example.com"
              />
            </div>
          </div>
        )}

        {activeTab === "b2b" && (
          <div className="admin-form-section">
            <h2>B2B Settings</h2>

            <div className="admin-form-grid">
              <AdminSelect
                label="Enable Cart"
                value={settingsData.b2b.enableCart}
                onChange={(value) =>
                  updateSettingsField("b2b", "enableCart", value)
                }
                options={yesNoOptions}
              />

              <AdminSelect
                label="Enable Wishlist"
                value={settingsData.b2b.enableWishlist}
                onChange={(value) =>
                  updateSettingsField("b2b", "enableWishlist", value)
                }
                options={yesNoOptions}
              />

              <AdminSelect
                label="Enable RFQ"
                value={settingsData.b2b.enableRFQ}
                onChange={(value) =>
                  updateSettingsField("b2b", "enableRFQ", value)
                }
                options={yesNoOptions}
              />

              <AdminSelect
                label="Enable Direct Order"
                value={settingsData.b2b.enableDirectOrder}
                onChange={(value) =>
                  updateSettingsField("b2b", "enableDirectOrder", value)
                }
                options={yesNoOptions}
              />

              <AdminSelect
                label="Show Price to Guest Users"
                value={settingsData.b2b.showPriceToGuestUsers}
                onChange={(value) =>
                  updateSettingsField("b2b", "showPriceToGuestUsers", value)
                }
                options={yesNoOptions}
              />

              <AdminSelect
                label="Show Price to Logged-in Users"
                value={settingsData.b2b.showPriceToLoggedInUsers}
                onChange={(value) =>
                  updateSettingsField("b2b", "showPriceToLoggedInUsers", value)
                }
                options={yesNoOptions}
              />

              <AdminFormField
                label="Default Quote Validity Days"
                type="number"
                value={settingsData.b2b.defaultQuoteValidityDays}
                onChange={(value) =>
                  updateSettingsField("b2b", "defaultQuoteValidityDays", value)
                }
              />

              <AdminSelect
                label="Approval Required for Orders"
                value={settingsData.b2b.approvalRequiredForOrders}
                onChange={(value) =>
                  updateSettingsField("b2b", "approvalRequiredForOrders", value)
                }
                options={yesNoOptions}
              />

              <AdminSelect
                label="Approval Required for RFQs"
                value={settingsData.b2b.approvalRequiredForRFQs}
                onChange={(value) =>
                  updateSettingsField("b2b", "approvalRequiredForRFQs", value)
                }
                options={yesNoOptions}
              />

              <AdminSelect
                label="Customer Registration Approval Required"
                value={settingsData.b2b.customerRegistrationApprovalRequired}
                onChange={(value) =>
                  updateSettingsField(
                    "b2b",
                    "customerRegistrationApprovalRequired",
                    value
                  )
                }
                options={yesNoOptions}
              />

              <AdminFormField
                label="Default MOQ Message"
                type="textarea"
                className="admin-form-field--wide"
                value={settingsData.b2b.defaultMOQMessage}
                onChange={(value) =>
                  updateSettingsField("b2b", "defaultMOQMessage", value)
                }
              />
            </div>
          </div>
        )}

        <div className="admin-form-actions">
          <AdminButton variant="secondary" onClick={handleResetChanges}>
            Reset Changes
          </AdminButton>

          <AdminButton variant="primary" onClick={handleSaveSettings}>
            Save Settings
          </AdminButton>
        </div>
      </section>

      <AdminMediaSelectorModal
        isOpen={Boolean(mediaSelectorTarget)}
        selectedUrl={
          mediaSelectorTarget === "websiteLogo"
            ? settingsData.general.websiteLogo
            : settingsData.general.favicon
        }
        onSelect={handleSelectMedia}
        onClose={() => setMediaSelectorTarget(null)}
      />
    </AdminLayout>
  );
};

export default AdminSettings;
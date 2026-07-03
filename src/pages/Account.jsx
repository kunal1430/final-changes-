import { useEffect, useState } from "react";

import TopHeader from "../components/TopHeader";
import Header from "../components/Header";
import Footer from "../components/Footer";
import Button from "../components/Button";

import {
  getCustomerProfile,
  saveCustomerProfile,
  updateCustomerPassword,
  getCustomerPaymentMethods,
  createCustomerPaymentMethod,
  setDefaultCustomerPaymentMethod,
  deleteCustomerPaymentMethod,
  getCustomerAddresses,
  createCustomerAddress,
  updateCustomerAddress,
  setDefaultCustomerAddress,
  deleteCustomerAddress,

} from "../api/customerDataApi";

import {
  getCurrentUserFromStorage,
  isUserAuthenticated,
} from "../utils/authStorage";

const emptyProfile = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  address: "",
  city: "",
  companyName: "",
  currentPassword: "",
  newPassword: "",
  confirmPassword: "",
};

const splitCustomerName = (name = "") => {
  const parts = String(name).trim().split(" ").filter(Boolean);

  return {
    firstName: parts[0] || "",
    lastName: parts.slice(1).join(" ") || "",
  };
};

const Account = () => {
  const currentUser = getCurrentUserFromStorage();

  const [formData, setFormData] = useState(emptyProfile);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [activeSection, setActiveSection] = useState("profile");

  const [paymentMethods, setPaymentMethods] = useState([]);
  const [paymentForm, setPaymentForm] = useState({
    provider: "Visa",
    cardHolderName: "",
    cardNumber: "",
    expiryMonth: "",
    expiryYear: "",
    isDefault: false,
});

const emptyAddressForm = {
  label: "Home",
  fullName: "",
  phone: "",
  streetAddress: "",
  apartment: "",
  city: "",
  state: "",
  postalCode: "",
  country: "India",
  isDefault: false,
};

const [addresses, setAddresses] = useState([]);
const [addressForm, setAddressForm] = useState(emptyAddressForm);
const [editingAddressId, setEditingAddressId] = useState(null);

  const [statusMessage, setStatusMessage] = useState({
    type: "",
    text: "",
  });

  const loadProfile = async () => {
    if (!isUserAuthenticated()) {
      setStatusMessage({
        type: "error",
        text: "Please login to view your account.",
      });
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);

      const profile = await getCustomerProfile();

      const nameParts = splitCustomerName(currentUser?.name || "");

      setFormData({
        firstName: profile?.firstName || nameParts.firstName,
        lastName: profile?.lastName || nameParts.lastName,
        email: profile?.email || currentUser?.email || "",
        phone: profile?.phone || "",
        address: profile?.address || "",
        city: profile?.city || "",
        companyName: profile?.companyName || "",
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (error) {
      setStatusMessage({
        type: "error",
        text: error.message || "Unable to load profile.",
      });
    } finally {
      setIsLoading(false);
    }
  };
  const loadPaymentMethods = async () => {
  try {
    const response = await getCustomerPaymentMethods();
    setPaymentMethods(Array.isArray(response?.items) ? response.items : []);
  } catch (error) {
    setStatusMessage({
      type: "error",
      text: error.message || "Unable to load payment methods.",
    });
  }
};

const handlePaymentFormChange = (event) => {
  const { name, value, type, checked } = event.target;

  setPaymentForm((currentForm) => ({
    ...currentForm,
    [name]: type === "checkbox" ? checked : value,
  }));
};

const handleAddPaymentMethod = async (event) => {
  event.preventDefault();

  if (!paymentForm.cardHolderName.trim()) {
    setStatusMessage({
      type: "error",
      text: "Card holder name is required.",
    });
    return;
  }

  if (!paymentForm.cardNumber.trim()) {
    setStatusMessage({
      type: "error",
      text: "Card number is required.",
    });
    return;
  }

  try {
    setIsSaving(true);

    await createCustomerPaymentMethod({
      methodType: "card",
      provider: paymentForm.provider,
      cardHolderName: paymentForm.cardHolderName,
      cardNumber: paymentForm.cardNumber,
      expiryMonth: paymentForm.expiryMonth,
      expiryYear: paymentForm.expiryYear,
      isDefault: paymentForm.isDefault,
    });

    setPaymentForm({
      provider: "Visa",
      cardHolderName: "",
      cardNumber: "",
      expiryMonth: "",
      expiryYear: "",
      isDefault: false,
    });

    await loadPaymentMethods();

    setStatusMessage({
      type: "success",
      text: "Payment method added successfully.",
    });
  } catch (error) {
    setStatusMessage({
      type: "error",
      text: error.message || "Unable to add payment method.",
    });
  } finally {
    setIsSaving(false);
  }
};

const handleSetDefaultPayment = async (methodId) => {
  try {
    await setDefaultCustomerPaymentMethod(methodId);
    await loadPaymentMethods();

    setStatusMessage({
      type: "success",
      text: "Default payment method updated.",
    });
  } catch (error) {
    setStatusMessage({
      type: "error",
      text: error.message || "Unable to update default payment method.",
    });
  }
};

const handleDeletePayment = async (methodId) => {
  const shouldDelete = window.confirm(
    "Are you sure you want to delete this payment method?"
  );

  if (!shouldDelete) {
    return;
  }

  try {
    await deleteCustomerPaymentMethod(methodId);
    await loadPaymentMethods();

    setStatusMessage({
      type: "success",
      text: "Payment method deleted.",
    });
  } catch (error) {
    setStatusMessage({
      type: "error",
      text: error.message || "Unable to delete payment method.",
    });
  }
};

const loadAddresses = async () => {
  try {
    const response = await getCustomerAddresses();
    setAddresses(Array.isArray(response?.items) ? response.items : []);
  } catch (error) {
    setStatusMessage({
      type: "error",
      text: error.message || "Unable to load addresses.",
    });
  }
};

const handleAddressFormChange = (event) => {
  const { name, value, type, checked } = event.target;

  setAddressForm((currentForm) => ({
    ...currentForm,
    [name]: type === "checkbox" ? checked : value,
  }));
};

const resetAddressForm = () => {
  setAddressForm(emptyAddressForm);
  setEditingAddressId(null);
};

const handleSaveAddress = async (event) => {
  event.preventDefault();

  if (
    !addressForm.fullName.trim() ||
    !addressForm.phone.trim() ||
    !addressForm.streetAddress.trim() ||
    !addressForm.city.trim()
  ) {
    setStatusMessage({
      type: "error",
      text: "Full name, phone, street address, and city are required.",
    });
    return;
  }

  try {
    setIsSaving(true);

    if (editingAddressId) {
      await updateCustomerAddress(editingAddressId, addressForm);
    } else {
      await createCustomerAddress(addressForm);
    }

    await loadAddresses();
    resetAddressForm();

    setStatusMessage({
      type: "success",
      text: editingAddressId
        ? "Address updated successfully."
        : "Address added successfully.",
    });
  } catch (error) {
    setStatusMessage({
      type: "error",
      text: error.message || "Unable to save address.",
    });
  } finally {
    setIsSaving(false);
  }
};

const handleEditAddress = (address) => {
  setEditingAddressId(address.id);

  setAddressForm({
    label: address.label || "Home",
    fullName: address.fullName || "",
    phone: address.phone || "",
    streetAddress: address.streetAddress || "",
    apartment: address.apartment || "",
    city: address.city || "",
    state: address.state || "",
    postalCode: address.postalCode || "",
    country: address.country || "India",
    isDefault: Boolean(address.isDefault),
  });

  setActiveSection("addresses");
};

const handleSetDefaultAddress = async (addressId) => {
  try {
    await setDefaultCustomerAddress(addressId);
    await loadAddresses();

    setStatusMessage({
      type: "success",
      text: "Default address updated.",
    });
  } catch (error) {
    setStatusMessage({
      type: "error",
      text: error.message || "Unable to update default address.",
    });
  }
};

const handleDeleteAddress = async (addressId) => {
  const shouldDelete = window.confirm(
    "Are you sure you want to delete this address?"
  );

  if (!shouldDelete) {
    return;
  }

  try {
    await deleteCustomerAddress(addressId);
    await loadAddresses();

    setStatusMessage({
      type: "success",
      text: "Address deleted successfully.",
    });
  } catch (error) {
    setStatusMessage({
      type: "error",
      text: error.message || "Unable to delete address.",
    });
  }
};


  useEffect(() => {
    loadProfile();
    loadPaymentMethods();
    loadAddresses();
  }, []);

  const welcomeName =
    formData.firstName || splitCustomerName(currentUser?.name || "").firstName || "User";

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((currentData) => ({
      ...currentData,
      [name]: value,
    }));
  };

  const handleCancel = () => {
    loadProfile();
    setStatusMessage({
      type: "",
      text: "",
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!isUserAuthenticated()) {
      setStatusMessage({
        type: "error",
        text: "Please login to update your profile.",
      });
      return;
    }

    const profilePayload = {
      firstName: formData.firstName.trim(),
      lastName: formData.lastName.trim(),
      email: formData.email.trim(),
      phone: formData.phone.trim(),
      address: formData.address.trim(),
      city: formData.city.trim(),
      companyName: formData.companyName.trim(),
    };

    if (!profilePayload.firstName || !profilePayload.email) {
      setStatusMessage({
        type: "error",
        text: "First name and email are required.",
      });
      return;
    }

    try {
      setIsSaving(true);

      const savedProfile = await saveCustomerProfile(profilePayload);

      const isChangingPassword =
        formData.currentPassword ||
        formData.newPassword ||
        formData.confirmPassword;

      if (isChangingPassword) {
        await updateCustomerPassword({
          currentPassword: formData.currentPassword,
          newPassword: formData.newPassword,
          confirmPassword: formData.confirmPassword,
        });
      }

      setFormData({
        firstName: savedProfile?.firstName || "",
        lastName: savedProfile?.lastName || "",
        email: savedProfile?.email || "",
        phone: savedProfile?.phone || "",
        address: savedProfile?.address || "",
        city: savedProfile?.city || "",
        companyName: savedProfile?.companyName || "",
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });

      setStatusMessage({
        type: "success",
        text: isChangingPassword
        ? "Profile and password updated successfully."
        : "Profile updated successfully.",
      });
    } catch (error) {
      setStatusMessage({
        type: "error",
        text: error.message || "Unable to update profile.",
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <main className="account-page">
      <TopHeader />

      <Header activePath="/account" />

      <section className="account-content">
        <div className="account-top-row">
          <div className="account-breadcrumb">
            <a href="/" className="account-breadcrumb__link">
              Home
            </a>
            <span className="account-breadcrumb__separator">/</span>
            <span className="account-breadcrumb__current">My Account</span>
          </div>

          <p className="account-welcome">
            Welcome! <span>{welcomeName}</span>
          </p>
        </div>

        <div className="account-layout">
          <aside className="account-sidebar">
            <div className="account-sidebar__group">
              <h3 className="account-sidebar__title">Manage My Account</h3>

              <nav className="account-sidebar__links">
                <a
                  href="#profile"
                  className={`account-sidebar__link ${
                    activeSection === "profile" ? "account-sidebar__link--active" : ""
                  }`}
                  onClick={(event) => {
                    event.preventDefault();
                    setActiveSection("profile");
                  }}
                >
                  My Profile
                </a>

                <a
                  href="#addresses"
                  className={`account-sidebar__link ${
                    activeSection === "addresses" ? "account-sidebar__link--active" : ""
                  }`}
                  onClick={(event) => {
                    event.preventDefault();
                    setActiveSection("addresses");
                  }}
                >
                  Address Book
                </a>

                <a
                  href="#payments"
                  className={`account-sidebar__link ${
                    activeSection === "payments" ? "account-sidebar__link--active" : ""
                  }`}
                  onClick={(event) => {
                    event.preventDefault();
                    setActiveSection("payments");
                  }}
                >
                  My Payment Options
                </a>

                <a href="/my-orders" className="account-sidebar__link">
                My Orders
                </a>

                <a  href="/my-cancellations" className="account-sidebar__link">
                    My Cancellations
                </a>

                <a href="/my-reviews" className="account-sidebar__link">
                  My Reviews
                </a>
              </nav>
            </div>

            <div className="account-sidebar__group">
              <h3 className="account-sidebar__title">My WishList</h3>

              <nav className="account-sidebar__links">
                <a 
                  href="/wishlist"
                  className="account-sidebar__link"
                >
                  My WishList
                </a>
              </nav>
            </div>
          </aside>

          <section className="account-profile-card">
            {activeSection === "profile" && (
          <>
           <h1 className="account-profile-card__title">Edit Your Profile</h1>

            {statusMessage.text && (
              <p
                className={`account-form__message account-form__message--${statusMessage.type}`}
              >
                {statusMessage.text}
              </p>
            
            )}

            {isLoading ? (
              <p>Loading profile...</p>
            ) : (
              <form className="account-form" onSubmit={handleSubmit}>
                <div className="account-form__row">
                  <label className="account-form__field">
                    <span className="account-form__label">First Name</span>
                    <input
                      type="text"
                      name="firstName"
                      value={formData.firstName}
                      onChange={handleChange}
                      className="account-form__input"
                      placeholder="First name"
                    />
                  </label>

                  <label className="account-form__field">
                    <span className="account-form__label">Last Name</span>
                    <input
                      type="text"
                      name="lastName"
                      value={formData.lastName}
                      onChange={handleChange}
                      className="account-form__input"
                      placeholder="Last name"
                    />
                  </label>
                </div>

                <div className="account-form__row">
                  <label className="account-form__field">
                    <span className="account-form__label">Email</span>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      className="account-form__input"
                      placeholder="email@example.com"
                    />
                  </label>

                  <label className="account-form__field">
                    <span className="account-form__label">Phone</span>
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      className="account-form__input"
                      placeholder="Phone number"
                    />
                  </label>
                </div>

                <div className="account-form__row">
                  <label className="account-form__field">
                    <span className="account-form__label">Address</span>
                    <input
                      type="text"
                      name="address"
                      value={formData.address}
                      onChange={handleChange}
                      className="account-form__input"
                      placeholder="Address"
                    />
                  </label>

                  <label className="account-form__field">
                    <span className="account-form__label">City</span>
                    <input
                      type="text"
                      name="city"
                      value={formData.city}
                      onChange={handleChange}
                      className="account-form__input"
                      placeholder="City"
                    />
                  </label>
                </div>

                <div className="account-form__row">
                  <label className="account-form__field">
                    <span className="account-form__label">Company Name</span>
                    <input
                      type="text"
                      name="companyName"
                      value={formData.companyName}
                      onChange={handleChange}
                      className="account-form__input"
                      placeholder="Company name"
                    />
                  </label>
                </div>

                <div className="account-form__password-section">
                  <span className="account-form__label">Password Changes</span>

                  <input
                    type="password"
                    name="currentPassword"
                    value={formData.currentPassword}
                    onChange={handleChange}
                    className="account-form__input account-form__input--wide"
                    placeholder="Current Password"
                  />

                  <input
                    type="password"
                    name="newPassword"
                    value={formData.newPassword}
                    onChange={handleChange}
                    className="account-form__input account-form__input--wide"
                    placeholder="New Password"
                  />

                  <input
                    type="password"
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    className="account-form__input account-form__input--wide"
                    placeholder="Confirm New Password"
                  />
                </div>

                <div className="account-form__actions">
                  <button
                    type="button"
                    className="account-form__cancel-button"
                    onClick={handleCancel}
                    disabled={isSaving}
                  >
                    Cancel
                  </button>

                  <Button
                    type="submit"
                    variant="primary"
                    size="md"
                    className="account-form__save-button"
                    disabled={isSaving}
                  >
                    {isSaving ? "Saving..." : "Save Changes"}
                  </Button>
                </div>
              </form>
              )}
              </>
  )}

  {activeSection === "addresses" && (
  <div>
    <h1 className="account-profile-card__title">Address Book</h1>

    {statusMessage.text && (
      <p
        className={`account-form__message account-form__message--${statusMessage.type}`}
      >
        {statusMessage.text}
      </p>
    )}

    <div style={{ display: "grid", gap: "16px", marginBottom: "32px" }}>
      {addresses.length === 0 ? (
        <p>No addresses saved yet.</p>
      ) : (
        addresses.map((address) => (
          <div
            key={address.id}
            style={{
              border: "1px solid #eee",
              borderRadius: "8px",
              padding: "16px",
              display: "flex",
              justifyContent: "space-between",
              gap: "16px",
              alignItems: "flex-start",
            }}
          >
            <div>
              <strong>{address.label}</strong>

              {address.isDefault && (
                <span style={{ color: "#db4444", marginLeft: "8px" }}>
                  Default
                </span>
              )}

              <p style={{ margin: "8px 0 0" }}>
                {address.fullName}
              </p>

              <p style={{ margin: "4px 0", color: "#666" }}>
                {address.streetAddress}
                {address.apartment ? `, ${address.apartment}` : ""}
              </p>

              <p style={{ margin: "4px 0", color: "#666" }}>
                {address.city}
                {address.state ? `, ${address.state}` : ""}{" "}
                {address.postalCode}
              </p>

              <p style={{ margin: "4px 0", color: "#666" }}>
                {address.country}
              </p>

              <p style={{ margin: "4px 0", color: "#666" }}>
                Phone: {address.phone}
              </p>
            </div>

            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
              {!address.isDefault && (
                <button
                  type="button"
                  onClick={() => handleSetDefaultAddress(address.id)}
                >
                  Set Default
                </button>
              )}

              <button
                type="button"
                onClick={() => handleEditAddress(address)}
              >
                Edit
              </button>

              <button
                type="button"
                onClick={() => handleDeleteAddress(address.id)}
              >
                Delete
              </button>
            </div>
          </div>
        ))
      )}
    </div>

    <h2 style={{ marginBottom: "16px" }}>
      {editingAddressId ? "Edit Address" : "Add New Address"}
    </h2>

    <form className="account-form" onSubmit={handleSaveAddress}>
      <div className="account-form__row">
        <label className="account-form__field">
          <span className="account-form__label">Address Label</span>
          <select
            name="label"
            value={addressForm.label}
            onChange={handleAddressFormChange}
            className="account-form__input"
          >
            <option value="Home">Home</option>
            <option value="Office">Office</option>
            <option value="Warehouse">Warehouse</option>
            <option value="Other">Other</option>
          </select>
        </label>

        <label className="account-form__field">
          <span className="account-form__label">Full Name</span>
          <input
            type="text"
            name="fullName"
            value={addressForm.fullName}
            onChange={handleAddressFormChange}
            className="account-form__input"
            placeholder="Full name"
          />
        </label>
      </div>

      <div className="account-form__row">
        <label className="account-form__field">
          <span className="account-form__label">Phone</span>
          <input
            type="tel"
            name="phone"
            value={addressForm.phone}
            onChange={handleAddressFormChange}
            className="account-form__input"
            placeholder="Phone number"
          />
        </label>

        <label className="account-form__field">
          <span className="account-form__label">Street Address</span>
          <input
            type="text"
            name="streetAddress"
            value={addressForm.streetAddress}
            onChange={handleAddressFormChange}
            className="account-form__input"
            placeholder="Street address"
          />
        </label>
      </div>

      <div className="account-form__row">
        <label className="account-form__field">
          <span className="account-form__label">Apartment / Floor</span>
          <input
            type="text"
            name="apartment"
            value={addressForm.apartment}
            onChange={handleAddressFormChange}
            className="account-form__input"
            placeholder="Apartment, floor, etc."
          />
        </label>

        <label className="account-form__field">
          <span className="account-form__label">City</span>
          <input
            type="text"
            name="city"
            value={addressForm.city}
            onChange={handleAddressFormChange}
            className="account-form__input"
            placeholder="City"
          />
        </label>
      </div>

      <div className="account-form__row">
        <label className="account-form__field">
          <span className="account-form__label">State</span>
          <input
            type="text"
            name="state"
            value={addressForm.state}
            onChange={handleAddressFormChange}
            className="account-form__input"
            placeholder="State"
          />
        </label>

        <label className="account-form__field">
          <span className="account-form__label">Postal Code</span>
          <input
            type="text"
            name="postalCode"
            value={addressForm.postalCode}
            onChange={handleAddressFormChange}
            className="account-form__input"
            placeholder="Postal code"
          />
        </label>
      </div>

      <div className="account-form__row">
        <label className="account-form__field">
          <span className="account-form__label">Country</span>
          <input
            type="text"
            name="country"
            value={addressForm.country}
            onChange={handleAddressFormChange}
            className="account-form__input"
            placeholder="Country"
          />
        </label>

        <label className="payment-default-checkbox">
          <input
            type="checkbox"
            name="isDefault"
            checked={addressForm.isDefault}
            onChange={handleAddressFormChange}
          />
          <span>Set as default address</span>
        </label>
      </div>

      <div className="account-form__actions">
        {editingAddressId && (
          <button
            type="button"
            className="account-form__cancel-button"
            onClick={resetAddressForm}
            disabled={isSaving}
          >
            Cancel Edit
          </button>
        )}

        <Button
          type="submit"
          variant="primary"
          size="md"
          disabled={isSaving}
        >
          {isSaving
            ? "Saving..."
            : editingAddressId
            ? "Update Address"
            : "Add Address"}
        </Button>
      </div>
    </form>
  </div>
)}

  {activeSection === "payments" && (
    <div>
      <h1 className="account-profile-card__title">My Payment Options</h1>

      {statusMessage.text && (
        <p
          className={`account-form__message account-form__message--${statusMessage.type}`}
        >
          {statusMessage.text}
        </p>
      )}

      <div style={{ display: "grid", gap: "16px", marginBottom: "32px" }}>
        {paymentMethods.length === 0 ? (
          <p>No payment methods saved yet.</p>
        ) : (
          paymentMethods.map((method) => (
            <div
              key={method.id}
              style={{
                border: "1px solid #eee",
                borderRadius: "8px",
                padding: "16px",
                display: "flex",
                justifyContent: "space-between",
                gap: "16px",
                alignItems: "center",
              }}
            >
              <div>
                <strong>{method.provider}</strong>
                <p style={{ margin: "6px 0" }}>
                  **** **** **** {method.lastFour}
                </p>
                <p style={{ margin: 0, color: "#666" }}>
                  {method.cardHolderName} · Expires {method.expiryMonth}/
                  {method.expiryYear}
                </p>
                {method.isDefault && (
                  <p style={{ color: "#db4444", margin: "6px 0 0" }}>
                    Default Payment Method
                  </p>
                )}
              </div>

              <div style={{ display: "flex", gap: "8px" }}>
                {!method.isDefault && (
                  <button
                    type="button"
                    onClick={() => handleSetDefaultPayment(method.id)}
                  >
                    Set Default
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => handleDeletePayment(method.id)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <h2 style={{ marginBottom: "16px" }}>Add Payment Method</h2>

      <form className="account-form" onSubmit={handleAddPaymentMethod}>
        <div className="account-form__row">
          <label className="account-form__field">
            <span className="account-form__label">Card Type</span>
            <select
              name="provider"
              value={paymentForm.provider}
              onChange={handlePaymentFormChange}
              className="account-form__input"
            >
              <option value="Visa">Visa</option>
              <option value="Mastercard">Mastercard</option>
              <option value="RuPay">RuPay</option>
              <option value="American Express">American Express</option>
            </select>
          </label>

          <label className="account-form__field">
            <span className="account-form__label">Card Holder Name</span>
            <input
              type="text"
              name="cardHolderName"
              value={paymentForm.cardHolderName}
              onChange={handlePaymentFormChange}
              className="account-form__input"
              placeholder="Name on card"
            />
          </label>
        </div>

        <div className="account-form__row">
          <label className="account-form__field">
            <span className="account-form__label">Card Number</span>
            <input
              type="text"
              name="cardNumber"
              value={paymentForm.cardNumber}
              onChange={handlePaymentFormChange}
              className="account-form__input"
              placeholder="Enter demo card number"
              maxLength="19"
            />
          </label>

          <label className="account-form__field">
            <span className="account-form__label">Expiry Month</span>
            <input
              type="text"
              name="expiryMonth"
              value={paymentForm.expiryMonth}
              onChange={handlePaymentFormChange}
              className="account-form__input"
              placeholder="MM"
              maxLength="2"
            />
          </label>
        </div>

        <div className="account-form__row">
          <label className="account-form__field">
            <span className="account-form__label">Expiry Year</span>
            <input
              type="text"
              name="expiryYear"
              value={paymentForm.expiryYear}
              onChange={handlePaymentFormChange}
              className="account-form__input"
              placeholder="YYYY"
              maxLength="4"
            />
          </label>

          <label className="payment-default-checkbox">
            <input
              type="checkbox"
              name="isDefault"
              checked={paymentForm.isDefault}
              onChange={handlePaymentFormChange}
            />
            <span>Set as default payment method</span>
          </label>
        </div>

        <div className="account-form__actions">
          <Button
            type="submit"
            variant="primary"
            size="md"
            disabled={isSaving}
          >
            {isSaving ? "Saving..." : "Add Payment Method"}
          </Button>
        </div>
      </form>
    </div>
  )}
          </section>
        </div>
      </section>

      <Footer />
    </main>
  );
};

export default Account;
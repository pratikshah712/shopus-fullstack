import { useCallback, useEffect, useState } from 'react'
import api from '../utils/axiosConfig'

const emptyAddress = {
  label: 'Home',
  recipient: '',
  phone: '',
  country: 'India',
  address: '',
  city: '',
  state: '',
  postalCode: '',
  isDefault: false,
}

function AddressBook() {
  const [addresses, setAddresses] = useState([])
  const [email, setEmail] = useState('')
  const [form, setForm] = useState(emptyAddress)
  const [editingId, setEditingId] = useState(null)
  const [formOpen, setFormOpen] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const loadAddresses = useCallback(async () => {
    setLoading(true)
    try {
      const [addressResponse, profileResponse] = await Promise.all([
        api.get('/users/addresses'),
        api.get('/users/profile'),
      ])
      setAddresses(Array.isArray(addressResponse.data?.data) ? addressResponse.data.data : [])
      setEmail(profileResponse.data?.data?.email || '')
      setError('')
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to load saved addresses. Please try again.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadAddresses()
  }, [loadAddresses])

  const resetForm = () => {
    setForm(emptyAddress)
    setEditingId(null)
    setFormOpen(false)
  }

  const startEdit = (address) => {
    setForm(Object.fromEntries(
      Object.keys(emptyAddress).map((key) => [key, address[key] ?? emptyAddress[key]])
    ))
    setEditingId(address._id)
    setFormOpen(true)
    setError('')
  }

  const submit = async (event) => {
    event.preventDefault()
    setSaving(true)
    setError('')
    try {
      if (editingId) {
        await api.put(`/users/addresses/${editingId}`, form)
      } else {
        await api.post('/users/addresses', form)
      }
      await loadAddresses()
      resetForm()
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to save this address. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  const setDefault = async (address) => {
    setError('')
    try {
      await api.put(`/users/addresses/${address._id}`, { ...address, isDefault: true })
      await loadAddresses()
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to set the default address.')
    }
  }

  const remove = async (addressId) => {
    if (!window.confirm('Remove this saved address?')) return
    setError('')
    try {
      await api.delete(`/users/addresses/${addressId}`)
      setAddresses((current) => current.filter((address) => address._id !== addressId))
      if (editingId === addressId) resetForm()
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to remove this address.')
    }
  }

  const fields = [
    ['label', 'Address label'],
    ['recipient', 'Name'],
    ['phone', 'Phone'],
    ['country', 'Country'],
    ['address', 'Street address'],
    ['city', 'City'],
    ['state', 'State'],
    ['postalCode', 'Zip / postal code'],
  ]

  return (
    <div className="profile-section address-section addresses">
      {error && <p className="paragraph" role="alert">{error}</p>}
      {loading ? (
        <p className="paragraph" role="status">Loading saved addresses...</p>
      ) : addresses.length ? (
        <div className="row gy-4">
          {addresses.map((address, index) => (
            <div className="col-md-6" key={address._id}>
              <article className="seller-info">
                <h3 className="heading">
                  {address.label || `Address-${String(index + 1).padStart(2, '0')}`}
                  {address.isDefault && <span className="address-default">Default</span>}
                </h3>
                <div className="info-list">
                  <div className="info-title">
                    <p>Name:</p>
                    {email && <p>Email:</p>}
                    <p>Phone:</p>
                    <p>City:</p>
                    <p>Zip:</p>
                  </div>
                  <div className="info-details">
                    <p>{address.recipient || '—'}</p>
                    {email && <p>{email}</p>}
                    <p>{address.phone || '—'}</p>
                    <p>{[address.address, address.city, address.state, address.country].filter(Boolean).join(', ') || '—'}</p>
                    <p>{address.postalCode || '—'}</p>
                  </div>
                </div>
                <div className="address-actions">
                  <button type="button" className="shop-btn" onClick={() => startEdit(address)}>Edit</button>
                  {!address.isDefault && (
                    <button type="button" className="shop-btn" onClick={() => setDefault(address)}>Set default</button>
                  )}
                  <button type="button" className="shop-btn address-remove" onClick={() => remove(address._id)}>Remove</button>
                </div>
              </article>
            </div>
          ))}
        </div>
      ) : (
        <p className="paragraph" role="status">You have no saved addresses yet.</p>
      )}

      {!formOpen && (
        <button
          type="button"
          className="shop-btn address-add"
          onClick={() => {
            setError('')
            setForm(emptyAddress)
            setEditingId(null)
            setFormOpen(true)
          }}
        >
          Add New Address
        </button>
      )}

      {formOpen && (
        <form className="review-form address-editor" onSubmit={submit}>
          <h3 className="comment-title">{editingId ? 'Edit Address' : 'Add Your Address'}</h3>
          <div className="row">
            {fields.map(([name, label]) => (
              <div className={name === 'address' ? 'col-12' : 'col-md-6'} key={name}>
                <div className="review-form-name">
                  <label className="form-label" htmlFor={`saved-address-${name}`}>{label}*</label>
                  <input
                    id={`saved-address-${name}`}
                    name={name}
                    type={name === 'phone' ? 'tel' : 'text'}
                    className="form-control"
                    value={form[name]}
                    onChange={(event) => setForm((current) => ({ ...current, [name]: event.target.value }))}
                    required
                    maxLength={200}
                  />
                </div>
              </div>
            ))}
          </div>
          <label className="address-default-checkbox">
            <input
              type="checkbox"
              checked={form.isDefault}
              onChange={(event) => setForm((current) => ({ ...current, isDefault: event.target.checked }))}
            />
            Set as default address
          </label>
          <div className="address-actions">
            <button type="submit" className="shop-btn" disabled={saving}>
              {saving ? 'Saving...' : editingId ? 'Update Address' : 'Save Address'}
            </button>
            <button type="button" className="shop-btn address-remove" onClick={resetForm} disabled={saving}>Cancel</button>
          </div>
        </form>
      )}
    </div>
  )
}

export default AddressBook

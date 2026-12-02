import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Header from '../comon/header'
import Footer from '../comon/footer'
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

function Addresses() {
  const [addresses, setAddresses] = useState([])
  const [form, setForm] = useState(emptyAddress)
  const [loading, setLoading] = useState(true)
  const [editingId, setEditingId] = useState(null)

  const fetchAddresses = async () => {
    try {
      const response = await api.get('/users/addresses')
      setAddresses(response.data.data || [])
    } catch (error) {
      alert(error.response?.data?.message || 'Unable to load saved addresses')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchAddresses() }, [])

  const submit = async (event) => {
    event.preventDefault()
    try {
      if (editingId) {
        await api.put(`/users/addresses/${editingId}`, form)
      } else {
        await api.post('/users/addresses', form)
      }
      await fetchAddresses()
      setEditingId(null)
      setForm(emptyAddress)
      alert(editingId ? 'Address updated' : 'Address saved')
    } catch (error) {
      alert(error.response?.data?.message || 'Unable to save address')
    }
  }

  const edit = (address) => {
    setEditingId(address._id)
    setForm(Object.fromEntries(Object.keys(emptyAddress).map((key) => [key, address[key] ?? emptyAddress[key]])))
  }

  const setDefault = async (address) => {
    try {
      await api.put(`/users/addresses/${address._id}`, { ...address, isDefault: true })
      await fetchAddresses()
    } catch (error) {
      alert(error.response?.data?.message || 'Unable to set default address')
    }
  }

  const cancelEdit = () => {
    setEditingId(null)
    setForm(emptyAddress)
  }

  const remove = async (addressId) => {
    try {
      await api.delete(`/users/addresses/${addressId}`)
      setAddresses((current) => current.filter((address) => address._id !== addressId))
    } catch (error) {
      alert(error.response?.data?.message || 'Unable to delete address')
    }
  }

  return (
    <>
      <Header />
      <section className="blog about-blog">
        <div className="container">
          <div className="blog-heading about-heading">
            <h1 className="heading">Saved addresses</h1>
            <Link to="/userDashboard">Back to account</Link>
          </div>
        </div>
      </section>
      <section className="product footer-padding">
        <div className="container">
          <div className="row g-4">
            <div className="col-lg-6">
              <h2 className="wrapper-heading">Your addresses</h2>
              {loading ? <p>Loading...</p> : addresses.length === 0 ? <p>No saved addresses yet.</p> : addresses.map((address) => (
                <article className="review-form mb-3" key={address._id}>
                  <h3>{address.label} {address.isDefault && <small>(Default)</small>}</h3>
                  <p>{address.recipient} · {address.phone}</p>
                  <p>{address.address}, {address.city}, {address.state}, {address.postalCode}, {address.country}</p>
                  <button type="button" className="shop-btn me-2" onClick={() => edit(address)}>Edit</button>
                  {!address.isDefault && <button type="button" className="shop-btn me-2" onClick={() => setDefault(address)}>Set default</button>}
                  <button type="button" className="shop-btn" onClick={() => remove(address._id)}>Remove</button>
                </article>
              ))}
            </div>
            <div className="col-lg-6">
              <form className="review-form" onSubmit={submit}>
                <h2 className="wrapper-heading">{editingId ? 'Edit address' : 'Add address'}</h2>
                {Object.entries({
                  label: 'Label',
                  recipient: 'Recipient name',
                  phone: 'Phone',
                  country: 'Country',
                  address: 'Street address',
                  city: 'City',
                  state: 'State',
                  postalCode: 'Postal code',
                }).map(([name, label]) => (
                  <div className="review-form-name mb-3" key={name}>
                    <label className="form-label" htmlFor={`address-${name}`}>{label}</label>
                    <input id={`address-${name}`} className="form-control" required maxLength="200" value={form[name]} onChange={(event) => setForm((current) => ({ ...current, [name]: event.target.value }))} />
                  </div>
                ))}
                <label className="d-block mb-3">
                  <input type="checkbox" checked={form.isDefault} onChange={(event) => setForm((current) => ({ ...current, isDefault: event.target.checked }))} /> Set as default
                </label>
                <button type="submit" className="shop-btn">{editingId ? 'Update address' : 'Save address'}</button>
                {editingId && <button type="button" className="shop-btn ms-2" onClick={cancelEdit}>Cancel</button>}
              </form>
            </div>
          </div>
        </div>
      </section>
      <Footer />
    </>
  )
}

export default Addresses

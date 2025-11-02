import React, { useEffect, useState } from 'react'
import axios from 'axios'
import { toast, ToastContainer } from 'react-toastify'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import 'react-toastify/dist/ReactToastify.css'

const Item = () => {
  const [items, setItems] = useState([])
  const [form, setForm] = useState({
    name: '',
    type: '',
    quantity: '',
    description: '',
  })
  const [editingItem, setEditingItem] = useState(null)
  const [userRole, setUserRole] = useState('user')
  const [loading, setLoading] = useState(true)

  const token = localStorage.getItem('token')

  useEffect(() => {
    if (!token) {
      toast.error('Session expired. Please log in again.')
      setLoading(false)
      return
    }

    const fetchUser = async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/users/profile', {
          headers: { Authorization: `Bearer ${token}` },
        })
        setUserRole(res.data.role)
      } catch (err) {
        console.error('Error fetching profile:', err)
        toast.error('Unable to retrieve user info.')
      }
    }

    const fetchItems = async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/items/get', {
          headers: { Authorization: `Bearer ${token}` },
        })
        setItems(res.data)
      } catch (err) {
        console.error('Error fetching items:', err)
        toast.error('Unable to retrieve items.')
      } finally {
        setLoading(false)
      }
    }

    fetchUser()
    fetchItems()
  }, [token])

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name || !form.type || !form.quantity) {
      toast.warning('Name, Type, and Quantity are required')
      return
    }
    setLoading(true)
    try {
      if (editingItem) {
        await axios.put(
          `http://localhost:5000/api/items/${editingItem._id}`,
          form,
          { headers: { Authorization: `Bearer ${token}` } }
        )
        // update locally
        setItems((prev) =>
          prev.map((i) => (i._id === editingItem._id ? { ...i, ...form } : i))
        )
        toast.success('Item updated successfully')
      } else {
        const res = await axios.post(
          'http://localhost:5000/api/items/add',
          form,
          { headers: { Authorization: `Bearer ${token}` } }
        )
        // add new item locally
        setItems((prev) => [res.data, ...prev])
        toast.success('Item added successfully')
      }

      setForm({ name: '', type: '', quantity: '', description: '' })
      setEditingItem(null)
    } catch (err) {
      console.error('Operation failed:', err)
      toast.error('Operation failed')
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = (item) => {
    setEditingItem(item)
    setForm({
      name: item.name,
      type: item.type,
      quantity: item.quantity,
      description: item.description || '',
    })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete permanently?')) return
    try {
      await axios.delete(`http://localhost:5000/api/items/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      setItems((prev) => prev.filter((i) => i._id !== id))
      toast.success('Item deleted successfully')
    } catch (err) {
      console.error('Delete failed:', err)
      toast.error('Delete failed')
    }
  }

const handleRelease = async (item) => {
  const qtyReleased = Number(prompt('Enter quantity to release:'));
  const releasedTo = prompt('Released to:');
  if (!qtyReleased || !releasedTo) return;

  console.log('→ releasing item id:', item._id);
  console.log('→ payload:', { qtyReleased, releasedTo });
  console.log('→ token:', token);

  try {
    const res = await axios.post(
      `http://localhost:5000/api/items/release/${item._id}`,
      { qtyReleased, releasedTo },
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      }
    );
    console.log('Release response data:', res.data);

    // **Toast success message**
    toast.success(res.data?.message || 'Item released successfully');

    // Update locally if you wish (assuming you adjust state for items)
    setItems((prev) =>
      prev.map((i) =>
        i._id === item._id ? { ...i, quantity: i.quantity - qtyReleased } : i
      )
    );

  } catch (err) {
    console.error('Release failed – error.response:', err.response);
    console.error('Release failed – error.response.data:', err.response?.data);
    console.error('Release failed – error.message:', err.message);
    toast.error(err.response?.data?.message || 'Release failed');
  }
};



  const SkeletonRow = () => (
    <tr className="animate-pulse">
      {Array(6)
        .fill(0)
        .map((_, i) => (
          <td key={i} className="border p-2 bg-gray-200 rounded h-6"></td>
        ))}
    </tr>
  )

  return (
    <motion.div
      className="p-6"
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <ToastContainer />
      <h1 className="text-2xl font-bold mb-4 text-center text-gray-800">
        Inventory
      </h1>

      <motion.form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 sm:grid-cols-5 gap-3 mb-6"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
      >
        <input
          name="name"
          value={form.name}
          onChange={handleChange}
          placeholder="Item Name"
          className="border p-2 rounded shadow-sm"
        />
        <input
          name="type"
          value={form.type}
          onChange={handleChange}
          placeholder="Item Type"
          className="border p-2 rounded shadow-sm"
        />
        <input
          name="quantity"
          value={form.quantity}
          onChange={handleChange}
          placeholder="Quantity"
          type="number"
          className="border p-2 rounded shadow-sm"
        />
        <textarea
          name="description"
          value={form.description}
          onChange={handleChange}
          placeholder="Description (optional)"
          rows="1"
          className="border p-2 rounded shadow-sm col-span-1 sm:col-span-2 resize-none"
          maxLength="200"
        />
        <motion.button
          type="submit"
          whileTap={{ scale: 0.95 }}
          className="bg-blue-600 hover:bg-blue-700 text-white p-2 rounded shadow-md transition col-span-1"
        >
          {editingItem ? 'Update' : 'Add'}
        </motion.button>
      </motion.form>

      {loading ? (
       <SkeletonRow/>
      ) : (
        <table className="min-w-full border border-gray-200 text-sm bg-white rounded-lg overflow-hidden shadow-md">
          <thead className="bg-gray-100">
            <tr>
              <th className="border p-2">Name</th>
              <th className="border p-2">Type</th>
              <th className="border p-2">Qty</th>

              <th className="border p-2">Status</th>
              <th className="border p-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.length > 0 ? (
              items.map((item, idx) => (
                <motion.tr
                  key={item._id}
                  className="text-center hover:bg-gray-50"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                >
                  <td className="border p-2">
                    <Link
                      to={`/items/${item._id}`}
                      className="text-blue-600 hover:underline font-medium"
                    >
                      {item.name}
                    </Link>
                  </td>
                  <td className="border p-2">{item.type}</td>
                  <td className="border p-2">{item.quantity}</td>

                  <td className="border p-2">{item.currentStatus}</td>
                  <td className="border p-2 flex justify-center gap-2 flex-wrap">
                    <motion.button
                      whileTap={{ scale: 0.95 }}
                      onClick={() => handleEdit(item)}
                      className="bg-yellow-400 px-2 py-1 rounded text-xs font-medium hover:bg-yellow-500 transition"
                    >
                      Edit
                    </motion.button>

                    {(userRole === 'admin' || userRole === 'superadmin') && (
                      <motion.button
                        whileTap={{ scale: 0.95 }}
                        onClick={() => handleRelease(item)}
                        className="bg-green-500 px-2 py-1 rounded text-xs text-white font-medium hover:bg-green-600 transition"
                      >
                        Release
                      </motion.button>
                    )}

                    {userRole === 'superadmin' && (
                      <motion.button
                        whileTap={{ scale: 0.95 }}
                        onClick={() => handleDelete(item._id)}
                        className="bg-red-700 px-2 py-1 rounded text-xs text-white font-medium hover:bg-red-800 transition"
                      >
                        Delete
                      </motion.button>
                    )}

                    {userRole === 'admin' || userRole === 'superadmin' ? (
                      <Link
                        to={`/admin-dashboard/items/${item._id}`}
                        className="bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700 transition text-xs font-medium"
                      >
                        View
                      </Link>
                    ) : userRole === 'user' ? (
                      <Link
                        to={`/user-dashboard/items/${item._id}`}
                        className="bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700 transition text-xs font-medium"
                      >
                        View
                      </Link>
                    ) : null}
                  </td>
                </motion.tr>
              ))
            ) : (
              <tr>
                <td colSpan="6" className="text-center text-gray-500 py-4">
                  No items found. Add your first item above.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      )}
    </motion.div>
  )
}

export default Item

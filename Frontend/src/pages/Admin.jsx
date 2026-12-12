import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  addFoodAdmin,
  extractErrorMessage,
  fetchAllUsersAdmin,
} from '../services/api'

const nonNegNum = z.coerce.number({ invalid_type_error: 'Required' }).min(0, 'Must be >= 0')

const addFoodSchema = z.object({
  name: z.string().trim().min(2, 'At least 2 characters'),
  category: z.string().trim().min(1, 'Required'),
  image: z.string().trim().min(1, 'Image URL required'),
  servingSize: z.coerce.number({ invalid_type_error: 'Required' }).min(1, 'Must be >= 1'),
  servingUnit: z.string().trim().min(1, 'Required'),
  foodType: z.enum(['Vegetarian', 'Non-Vegetarian']),
  calories: nonNegNum,
  protein: nonNegNum,
  carbs: nonNegNum,
  fats: nonNegNum,
  fiber: nonNegNum,
  sugar: nonNegNum,
  saturatedFat: nonNegNum,
  cholesterol: nonNegNum,
  sodium: nonNegNum,
  potassium: nonNegNum,
  vitaminC: nonNegNum,
  calcium: nonNegNum,
  iron: nonNegNum,
})

function Admin({ onFoodAdded }) {
  const [users, setUsers] = useState([])
  const [usersLoading, setUsersLoading] = useState(true)
  const [usersError, setUsersError] = useState('')
  const [foodFeedback, setFoodFeedback] = useState(null)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(addFoodSchema),
    defaultValues: {
      foodType: 'Vegetarian',
      servingUnit: 'g',
      servingSize: 100,
    },
  })

  useEffect(() => {
    let active = true
    async function loadUsers() {
      setUsersLoading(true)
      setUsersError('')
      try {
        const list = await fetchAllUsersAdmin()
        if (active) setUsers(list)
      } catch (err) {
        if (active) setUsersError(extractErrorMessage(err, 'Failed to load users.'))
      } finally {
        if (active) setUsersLoading(false)
      }
    }
    loadUsers()
    return () => {
      active = false
    }
  }, [])

  async function onSubmitFood(values) {
    setFoodFeedback(null)
    try {
      const res = await addFoodAdmin(values)
      if (res?.errors || res?.code === 11000) {
        setFoodFeedback({
          type: 'error',
          message: 'Could not insert food. Food name may already exist.',
        })
        return
      }
      setFoodFeedback({
        type: 'success',
        message: res?.message || 'Food item inserted successfully.',
      })
      reset({ foodType: 'Vegetarian', servingUnit: 'g', servingSize: 100 })
      onFoodAdded()
    } catch (err) {
      setFoodFeedback({
        type: 'error',
        message: extractErrorMessage(err, 'Failed to add food item.'),
      })
    }
  }

  return (
    <div className="admin-theme">
      <main className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Admin Management</h1>
          <p className="page-subtitle">
            Add new foods to the Nutrify catalog and inspect registered users.
          </p>
        </div>
      </div>

      <div className="admin-grid">
        {/* ADD FOOD FORM */}
        <section className="surface-card">
          <h2 className="section-heading">Add New Food Item</h2>
          <form className="form-stack" onSubmit={handleSubmit(onSubmitFood)} noValidate>
            <div className="form-grid-2">
              <div>
                <label className="input-label" htmlFor="food-name">Name</label>
                <input id="food-name" className="text-input" {...register('name')} placeholder="e.g., Rolled Oats" />
                {errors.name && <p className="field-error">{errors.name.message}</p>}
              </div>
              <div>
                <label className="input-label" htmlFor="food-cat">Category</label>
                <input id="food-cat" className="text-input" {...register('category')} placeholder="e.g., Grains" />
                {errors.category && <p className="field-error">{errors.category.message}</p>}
              </div>
            </div>

            <div className="form-grid-2">
              <div>
                <label className="input-label" htmlFor="food-img">Image URL</label>
                <input id="food-img" className="text-input" {...register('image')} placeholder="https://..." />
                {errors.image && <p className="field-error">{errors.image.message}</p>}
              </div>
              <div>
                <label className="input-label" htmlFor="food-type">Food Type</label>
                <select id="food-type" className="select-input" {...register('foodType')}>
                  <option value="Vegetarian">Vegetarian</option>
                  <option value="Non-Vegetarian">Non-Vegetarian</option>
                </select>
              </div>
            </div>

            <div className="form-grid-2">
              <div>
                <label className="input-label" htmlFor="serving-size">Serving Size</label>
                <input id="serving-size" type="number" className="text-input" {...register('servingSize')} />
                {errors.servingSize && <p className="field-error">{errors.servingSize.message}</p>}
              </div>
              <div>
                <label className="input-label" htmlFor="serving-unit">Serving Unit</label>
                <input id="serving-unit" className="text-input" {...register('servingUnit')} placeholder="g / ml / piece" />
                {errors.servingUnit && <p className="field-error">{errors.servingUnit.message}</p>}
              </div>
            </div>

            <div className="form-grid-3">
              {[
                ['calories', 'Calories'],
                ['protein', 'Protein (g)'],
                ['carbs', 'Carbs (g)'],
                ['fats', 'Fats (g)'],
                ['fiber', 'Fiber (g)'],
                ['sugar', 'Sugar (g)'],
                ['saturatedFat', 'Sat. Fat (g)'],
                ['cholesterol', 'Cholesterol (mg)'],
                ['sodium', 'Sodium (mg)'],
                ['potassium', 'Potassium (mg)'],
                ['vitaminC', 'Vitamin C (mg)'],
                ['calcium', 'Calcium (mg)'],
                ['iron', 'Iron (mg)'],
              ].map(([field, label]) => (
                <div key={field}>
                  <label className="input-label" htmlFor={`f-${field}`}>{label}</label>
                  <input
                    id={`f-${field}`}
                    type="number"
                    step="0.1"
                    className="text-input"
                    {...register(field)}
                  />
                  {errors[field] && <p className="field-error">{errors[field].message}</p>}
                </div>
              ))}
            </div>

            {foodFeedback && (
              <div className={`status-banner ${foodFeedback.type}`} role="status">
                <span>{foodFeedback.message}</span>
              </div>
            )}

            <button type="submit" className="btn-primary" disabled={isSubmitting}>
              {isSubmitting ? 'Adding Food...' : 'Add Food Item'}
            </button>
          </form>
        </section>

        {/* USERS LIST */}
        <section className="surface-card">
          <h2 className="section-heading">Registered Users ({users.length})</h2>
          {usersLoading ? (
            <p className="page-subtitle">Loading users...</p>
          ) : usersError ? (
            <div className="status-banner error">{usersError}</div>
          ) : users.length === 0 ? (
            <div className="empty-state">
              <p>No users found.</p>
            </div>
          ) : (
            <div className="users-table-wrap">
              <table className="users-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Age</th>
                    <th>Role</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u._id}>
                      <td>{u.Name}</td>
                      <td>{u.Email}</td>
                      <td>{u.Age}</td>
                      <td>{u.Role || 'User'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </main>
    </div>
  )
}

export default Admin

import { useState } from 'react'
import { addFoodTrackApi, extractErrorMessage, getTodayInputDate } from '../services/api'

function TrackFoodModal({
  userId,
  foods,
  initialFood,
  initialDate,
  onClose,
  onTracked,
}) {
  const [selectedFoodId, setSelectedFoodId] = useState(
    initialFood?._id || foods[0]?._id || ''
  )
  const [date, setDate] = useState(initialDate || getTodayInputDate())
  const [quantity, setQuantity] = useState('1')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const selectedFood = foods.find((f) => f._id === selectedFoodId) || null
  const qtyNumber = Number(quantity) || 0

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')

    if (!selectedFoodId) {
      setError('Please select a food item.')
      return
    }
    if (!date) {
      setError('Please select a date.')
      return
    }
    if (!qtyNumber || qtyNumber <= 0) {
      setError('Quantity must be greater than 0.')
      return
    }

    setSubmitting(true)
    try {
      const data = await addFoodTrackApi({
        userID: userId,
        foodID: selectedFoodId,
        date,
        quantity: qtyNumber,
      })
      onTracked(date, data?.message || 'Food item added to track.')
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to log food item.'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="track-modal-title">
      <div className="modal-card">
        <div className="modal-header">
          <div>
            <h2 id="track-modal-title" className="modal-title">Log Food Intake</h2>
            <p className="page-subtitle">Add a food item to your daily nutrition log.</p>
          </div>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Close modal"
          >
            &times;
          </button>
        </div>

        {foods.length === 0 ? (
          <div className="empty-state">
            <h3>No foods available</h3>
            <p>The food catalog is currently empty. Ask an Admin to add foods first.</p>
            <button type="button" className="btn-secondary" onClick={onClose}>
              Close
            </button>
          </div>
        ) : (
          <form className="form-stack" onSubmit={handleSubmit}>
            <div>
              <label htmlFor="track-food-select" className="input-label">
                Food Item
              </label>
              <select
                id="track-food-select"
                className="select-input"
                value={selectedFoodId}
                onChange={(e) => setSelectedFoodId(e.target.value)}
              >
                {foods.map((food) => (
                  <option key={food._id} value={food._id}>
                    {food.name} ({food.servingSize} {food.servingUnit} · {food.calories} kcal)
                  </option>
                ))}
              </select>
            </div>

            <div className="form-grid-2">
              <div>
                <label htmlFor="track-date" className="input-label">
                  Date
                </label>
                <input
                  id="track-date"
                  type="date"
                  className="text-input"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                />
              </div>

              <div>
                <label htmlFor="track-quantity" className="input-label">
                  Servings (Quantity)
                </label>
                <input
                  id="track-quantity"
                  type="number"
                  step="0.25"
                  min="0.25"
                  className="text-input"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                />
              </div>
            </div>

            {selectedFood && qtyNumber > 0 && (
              <div className="food-card-macros" aria-label="Estimated nutrition for selected quantity">
                <div>
                  <p className="mini-stat-val">{Math.round(selectedFood.calories * qtyNumber)}</p>
                  <p className="mini-stat-lbl">kcal</p>
                </div>
                <div>
                  <p className="mini-stat-val">{(selectedFood.protein * qtyNumber).toFixed(1)}g</p>
                  <p className="mini-stat-lbl">Protein</p>
                </div>
                <div>
                  <p className="mini-stat-val">{(selectedFood.carbs * qtyNumber).toFixed(1)}g</p>
                  <p className="mini-stat-lbl">Carbs</p>
                </div>
                <div>
                  <p className="mini-stat-val">{(selectedFood.fats * qtyNumber).toFixed(1)}g</p>
                  <p className="mini-stat-lbl">Fats</p>
                </div>
              </div>
            )}

            {error && (
              <div className="status-banner error" role="alert">
                <span>{error}</span>
              </div>
            )}

            <div className="food-card-actions">
              <button type="button" className="btn-secondary" onClick={onClose}>
                Cancel
              </button>
              <button type="submit" className="btn-primary" disabled={submitting}>
                {submitting ? 'Logging...' : 'Save Entry'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}

export default TrackFoodModal

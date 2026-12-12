import { useEffect, useMemo, useState } from 'react'
import nutrifyHero from '../assets/nutrify-hero.jpg'
import TrackFoodModal from '../components/TrackFoodModal'
import {
  extractErrorMessage,
  fetchTrackByDate,
  getTodayInputDate,
} from '../services/api'

function getTimeGreeting() {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 17) return 'Good afternoon'
  return 'Good evening'
}

function getDisplayName(email) {
  if (!email || typeof email !== 'string') return 'there'
  const raw = email.split('@')[0]?.replace(/[._-]+/g, ' ').trim()
  if (!raw) return 'there'
  return raw.charAt(0).toUpperCase() + raw.slice(1)
}

function shiftDate(yyyyMmDd, deltaDays) {
  const d = new Date(yyyyMmDd)
  if (Number.isNaN(d.getTime())) return getTodayInputDate()
  d.setDate(d.getDate() + deltaDays)
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function Dashboard({ user, foods, foodsLoading, onOpenFoods, onSessionExpired, onNotify }) {
  const [selectedDate, setSelectedDate] = useState(getTodayInputDate)
  const [tracks, setTracks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [banner, setBanner] = useState('')
  const [showTrackModal, setShowTrackModal] = useState(false)
  const [refreshTick, setRefreshTick] = useState(0)

  const userId = user?.id

  const foodById = useMemo(() => {
    const map = new Map()
    for (const item of foods) {
      map.set(item._id, item)
    }
    return map
  }, [foods])

  useEffect(() => {
    if (!userId) return
    let active = true

    fetchTrackByDate(userId, selectedDate)
      .then((data) => {
        if (!active) return
        setTracks(data)
        setError('')
      })
      .catch((err) => {
        if (!active) return
        if (err?.response?.status === 401) {
          onSessionExpired()
          return
        }
        setError(extractErrorMessage(err, 'Could not load nutrition log for this date.'))
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [userId, selectedDate, refreshTick, onSessionExpired])

  const enrichedTracks = useMemo(() => {
    return tracks.map((entry) => {
      const food = foodById.get(entry.foodID) || null
      const qty = Number(entry.quantity) || 0
      return {
        ...entry,
        food,
        calcCalories: food ? food.calories * qty : 0,
        calcProtein: food ? food.protein * qty : 0,
        calcCarbs: food ? food.carbs * qty : 0,
        calcFats: food ? food.fats * qty : 0,
        calcFiber: food ? food.fiber * qty : 0,
      }
    })
  }, [tracks, foodById])

  const totals = useMemo(() => {
    return enrichedTracks.reduce(
      (acc, item) => ({
        calories: acc.calories + item.calcCalories,
        protein: acc.protein + item.calcProtein,
        carbs: acc.carbs + item.calcCarbs,
        fats: acc.fats + item.calcFats,
        fiber: acc.fiber + item.calcFiber,
      }),
      { calories: 0, protein: 0, carbs: 0, fats: 0, fiber: 0 }
    )
  }, [enrichedTracks])

  function handleTracked(loggedDate, message) {
    setShowTrackModal(false)
    setBanner(message)
    onNotify?.(`${message} (${loggedDate})`, 'success')
    setLoading(true)
    if (loggedDate !== selectedDate) {
      setSelectedDate(loggedDate)
    } else {
      setRefreshTick((t) => t + 1)
    }
  }

  const greeting = getTimeGreeting()
  const displayName = getDisplayName(user?.email)

  const macroCards = [
    { key: 'calories', label: 'Calories', value: Math.round(totals.calories), unit: 'kcal', goal: 2000, highlight: true },
    { key: 'protein', label: 'Protein', value: totals.protein.toFixed(1), unit: 'g', goal: 150 },
    { key: 'carbs', label: 'Carbs', value: totals.carbs.toFixed(1), unit: 'g', goal: 250 },
    { key: 'fats', label: 'Fats', value: totals.fats.toFixed(1), unit: 'g', goal: 70 },
    { key: 'fiber', label: 'Fiber', value: totals.fiber.toFixed(1), unit: 'g', goal: 30 },
  ]

  return (
    <div className="dashboard-theme">
      <main className="page-container">
      <div className="page-header">
        <div>
          <p className="dashboard-greeting">
            {greeting}, {displayName}!
          </p>
          <h1 className="page-title">Daily Nutrition Dashboard</h1>
          <p className="page-subtitle">
            Real-time intake calculated from your logged meals for {selectedDate}.
          </p>
        </div>

        <div className="date-toolbar">
          <button
            type="button"
            className="btn-secondary"
            onClick={() => setSelectedDate((d) => shiftDate(d, -1))}
            aria-label="Previous day"
          >
            &larr; Prev
          </button>
          <input
            type="date"
            className="date-input"
            aria-label="Select tracking date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
          />
          <button
            type="button"
            className="btn-secondary"
            onClick={() => setSelectedDate((d) => shiftDate(d, 1))}
            aria-label="Next day"
          >
            Next &rarr;
          </button>
          <button
            type="button"
            className="btn-primary"
            onClick={() => setShowTrackModal(true)}
            disabled={foodsLoading}
          >
            + Log Food
          </button>
        </div>
      </div>

      {banner && (
        <div className="status-banner success" style={{ marginBottom: '18px' }} role="status">
          <span>{banner}</span>
        </div>
      )}

      {error && (
        <div className="status-banner error" style={{ marginBottom: '18px' }} role="alert">
          <span>{error}</span>
        </div>
      )}

      {/* MACRO SUMMARY */}
      <section className="macro-grid" aria-label="Daily nutrition totals">
        {macroCards.map((card) => {
          const pct = Math.min(100, Math.max(0, ((totals[card.key] || 0) / card.goal) * 100))
          return (
            <div
              key={card.key}
              className={`macro-card${card.highlight ? ' highlight' : ''}`}
              style={{ '--fill-pct': `${pct.toFixed(1)}%` }}
            >
              <span className="macro-label">{card.label}</span>
              <span className="macro-value">
                {card.value}
                <span className="macro-unit">{card.unit}</span>
              </span>
              <span className="macro-goal">
                {Math.round(pct)}% of {card.goal} {card.unit}
              </span>
            </div>
          )
        })}
      </section>

      {/* LOGGED FOODS LIST */}
      <section className="surface-card">
        <div className="section-heading">
          <span>Logged Meals ({enrichedTracks.length})</span>
          <button type="button" className="btn-secondary" onClick={onOpenFoods}>
            Browse Food Catalog
          </button>
        </div>

        {loading ? (
          <div className="empty-state">
            <p>Loading your food log...</p>
          </div>
        ) : enrichedTracks.length === 0 ? (
          <div className="empty-state">
            <h3>No meals logged for {selectedDate}</h3>
            <p>Start tracking your daily nutrition by logging a food item.</p>
            <button
              type="button"
              className="btn-primary"
              onClick={() => setShowTrackModal(true)}
            >
              + Log Your First Meal
            </button>
          </div>
        ) : (
          <div className="track-list">
            {enrichedTracks.map((item) => (
              <article key={item._id} className="track-item">
                <div className="track-item-left">
                  <img
                    src={item.food?.image || nutrifyHero}
                    alt={item.food?.name || 'Tracked food'}
                    className="track-thumb"
                    onError={(e) => {
                      e.currentTarget.src = nutrifyHero
                    }}
                  />
                  <div>
                    <p className="track-name">
                      {item.food?.name || `Food ID: ${item.foodID}`}
                    </p>
                    <p className="track-meta">
                      {item.quantity} serving{item.quantity === 1 ? '' : 's'}
                      {item.food
                        ? ` (${item.food.servingSize} ${item.food.servingUnit} each · ${item.food.category})`
                        : ''}
                    </p>
                  </div>
                </div>

                {item.food ? (
                  <div className="track-macros">
                    <span className="cal-badge">{Math.round(item.calcCalories)} kcal</span>
                    <span>P: {item.calcProtein.toFixed(1)}g</span>
                    <span>C: {item.calcCarbs.toFixed(1)}g</span>
                    <span>F: {item.calcFats.toFixed(1)}g</span>
                  </div>
                ) : (
                  <div className="track-macros">
                    <span>Quantity: {item.quantity}</span>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </section>

      {showTrackModal && (
        <TrackFoodModal
          userId={user.id}
          foods={foods}
          initialDate={selectedDate}
          onClose={() => setShowTrackModal(false)}
          onTracked={handleTracked}
        />
      )}
    </main>
    </div>
  )
}

export default Dashboard

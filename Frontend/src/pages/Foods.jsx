import { useMemo, useState } from 'react'
import nutrifyHero from '../assets/nutrify-hero.jpg'
import TrackFoodModal from '../components/TrackFoodModal'
import { extractErrorMessage, searchFoodsByName } from '../services/api'

function Foods({ user, foods, foodsLoading, onRefreshFoods, onTrackedNavigate, onNotify }) {
  const [searchTerm, setSearchTerm] = useState('')
  const [searchResults, setSearchResults] = useState(null)
  const [searching, setSearching] = useState(false)
  const [searchError, setSearchError] = useState('')
  const [dietFilter, setDietFilter] = useState('All')
  const [detailFood, setDetailFood] = useState(null)
  const [trackFood, setTrackFood] = useState(null)
  const [banner, setBanner] = useState('')

  const activeList = searchResults !== null ? searchResults : foods

  const filteredFoods = useMemo(() => {
    if (dietFilter === 'All') return activeList
    return activeList.filter((item) => item.foodType === dietFilter)
  }, [activeList, dietFilter])

  async function handleSearchSubmit(e) {
    e.preventDefault()
    setSearchError('')
    setSearching(true)
    try {
      if (!searchTerm.trim()) {
        setSearchResults(null)
        await onRefreshFoods()
      } else {
        const results = await searchFoodsByName(searchTerm)
        setSearchResults(results)
      }
    } catch (err) {
      setSearchError(extractErrorMessage(err, 'Failed to search foods.'))
    } finally {
      setSearching(false)
    }
  }

  function handleClearSearch() {
    setSearchTerm('')
    setSearchResults(null)
    setSearchError('')
  }

  function handleTracked(loggedDate, message) {
    setTrackFood(null)
    setBanner(`${message} (${loggedDate})`)
    onNotify?.(`${message} (${loggedDate})`, 'success')
  }

  return (
    <div className="foods-theme">
      <main className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Food Nutrition Catalog</h1>
          <p className="page-subtitle">
            Search verified foods, inspect full micronutrient profiles, and log meals.
          </p>
        </div>

        <button type="button" className="btn-secondary" onClick={onRefreshFoods}>
          Refresh Catalog
        </button>
      </div>

      {banner && (
        <div
          className="status-banner success"
          style={{ marginBottom: '18px', justifyContent: 'space-between' }}
          role="status"
        >
          <span>{banner}</span>
          <button type="button" className="auth-switch-btn" onClick={onTrackedNavigate}>
            View Dashboard &rarr;
          </button>
        </div>
      )}

      <div className="search-bar-row">
        <form className="search-form" onSubmit={handleSearchSubmit}>
          <input
            type="text"
            className="search-input"
            aria-label="Search food by name"
            placeholder="Search food by name (e.g., Apple, Oats, Chicken)..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <button type="submit" className="btn-primary" disabled={searching}>
            {searching ? 'Searching...' : 'Search'}
          </button>
          {searchResults !== null && (
            <button type="button" className="btn-secondary" onClick={handleClearSearch}>
              Reset
            </button>
          )}
        </form>

        <div className="filter-pills" role="group" aria-label="Filter by food type">
          {['All', 'Vegetarian', 'Non-Vegetarian'].map((type) => (
            <button
              key={type}
              type="button"
              className={`filter-pill ${dietFilter === type ? 'active' : ''}`}
              onClick={() => setDietFilter(type)}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      {searchError && (
        <div className="status-banner error" style={{ marginBottom: '18px' }} role="alert">
          <span>{searchError}</span>
        </div>
      )}

      {foodsLoading || searching ? (
        <div className="surface-card empty-state">
          <p>Loading food catalog...</p>
        </div>
      ) : filteredFoods.length === 0 ? (
        <div className="surface-card empty-state">
          <h3>No food items found</h3>
          <p>
            {searchResults !== null
              ? `No foods matched "${searchTerm}".`
              : 'No food items are currently available in the database.'}
          </p>
          {searchResults !== null && (
            <button type="button" className="btn-secondary" onClick={handleClearSearch}>
              Show All Foods
            </button>
          )}
        </div>
      ) : (
        <section className="foods-grid" aria-label="Food items">
          {filteredFoods.map((food) => (
            <article key={food._id} className="food-card">
              <div
                className="food-card-img-wrap"
                onClick={() => setDetailFood(food)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    setDetailFood(food)
                  }
                }}
                aria-label={`View nutrition details for ${food.name}`}
              >
                <img
                  src={food.image || nutrifyHero}
                  alt={food.name}
                  className="food-card-img"
                  onError={(e) => {
                    e.currentTarget.src = nutrifyHero
                  }}
                />
                <span
                  className={`diet-badge ${
                    food.foodType === 'Vegetarian' ? 'veg' : 'nonveg'
                  }`}
                >
                  {food.foodType}
                </span>
              </div>

              <div className="food-card-body">
                <div>
                  <h2 className="food-card-title">{food.name}</h2>
                  <p className="food-card-cat">
                    {food.category} &middot; {food.servingSize} {food.servingUnit}
                  </p>
                </div>

                <div className="food-card-macros">
                  <div>
                    <p className="mini-stat-val">{food.calories}</p>
                    <p className="mini-stat-lbl">kcal</p>
                  </div>
                  <div>
                    <p className="mini-stat-val">{food.protein}g</p>
                    <p className="mini-stat-lbl">Protein</p>
                  </div>
                  <div>
                    <p className="mini-stat-val">{food.carbs}g</p>
                    <p className="mini-stat-lbl">Carbs</p>
                  </div>
                  <div>
                    <p className="mini-stat-val">{food.fats}g</p>
                    <p className="mini-stat-lbl">Fats</p>
                  </div>
                </div>

                <div className="food-card-actions">
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => setDetailFood(food)}
                  >
                    Details
                  </button>
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={() => setTrackFood(food)}
                  >
                    + Track
                  </button>
                </div>
              </div>
            </article>
          ))}
        </section>
      )}

      {/* FOOD DETAILS MODAL */}
      {detailFood && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="detail-title">
          <div className="modal-card">
            <div className="modal-header">
              <div>
                <h2 id="detail-title" className="modal-title">{detailFood.name}</h2>
                <p className="page-subtitle">
                  {detailFood.category} &middot; {detailFood.foodType} &middot; Serving: {detailFood.servingSize} {detailFood.servingUnit}
                </p>
              </div>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setDetailFood(null)}
                aria-label="Close details"
              >
                &times;
              </button>
            </div>

            <div className="nutrient-table">
              <div className="nutrient-row"><span>Calories</span><span>{detailFood.calories} kcal</span></div>
              <div className="nutrient-row"><span>Protein</span><span>{detailFood.protein} g</span></div>
              <div className="nutrient-row"><span>Carbs</span><span>{detailFood.carbs} g</span></div>
              <div className="nutrient-row"><span>Fats</span><span>{detailFood.fats} g</span></div>
              <div className="nutrient-row"><span>Fiber</span><span>{detailFood.fiber} g</span></div>
              <div className="nutrient-row"><span>Sugar</span><span>{detailFood.sugar} g</span></div>
              <div className="nutrient-row"><span>Saturated Fat</span><span>{detailFood.saturatedFat} g</span></div>
              <div className="nutrient-row"><span>Cholesterol</span><span>{detailFood.cholesterol} mg</span></div>
              <div className="nutrient-row"><span>Sodium</span><span>{detailFood.sodium} mg</span></div>
              <div className="nutrient-row"><span>Potassium</span><span>{detailFood.potassium} mg</span></div>
              <div className="nutrient-row"><span>Vitamin C</span><span>{detailFood.vitaminC} mg</span></div>
              <div className="nutrient-row"><span>Calcium</span><span>{detailFood.calcium} mg</span></div>
              <div className="nutrient-row"><span>Iron</span><span>{detailFood.iron} mg</span></div>
            </div>

            <div className="food-card-actions">
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setDetailFood(null)}
              >
                Close
              </button>
              <button
                type="button"
                className="btn-primary"
                onClick={() => {
                  const chosen = detailFood
                  setDetailFood(null)
                  setTrackFood(chosen)
                }}
              >
                + Track This Food
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TRACK MODAL */}
      {trackFood && (
        <TrackFoodModal
          userId={user.id}
          foods={foods}
          initialFood={trackFood}
          onClose={() => setTrackFood(null)}
          onTracked={handleTracked}
        />
      )}
    </main>
    </div>
  )
}

export default Foods

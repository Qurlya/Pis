// PromotionsScreen.jsx — страница «Акции» (объект 2, таблица promotions).
// Полный цикл: загрузка (GET), добавление (POST),
// редактирование через модальное окно (PUT, подраздел 3.9), удаление (DELETE).

import { useState, useEffect } from "react"
import PromotionEditModal from "../components/PromotionEditModal"

const API_URL = "http://localhost:3000/promotions"

// пустая форма: поля совпадают с колонками таблицы promotions
const emptyPromotion = {
  title: "",
  shop_name: "",
  discount: "",
  min_purchase: "",
  promo_code: "",
  conditions: "",
}

// разбирает ответ сервера; при коде ошибки бросает исключение с текстом от сервера
function readResponse(response) {
  return response.json().then(function (data) {
    if (!response.ok) {
      throw new Error(data.error || "Ошибка сервера")
    }
    return data
  })
}

function PromotionsScreen() {
  // список акций, полученных с сервера
  const [promotions, setPromotions] = useState([])
  // управляемые поля формы добавления
  const [form, setForm] = useState(emptyPromotion)
  // акция, открытая в модальном окне (null — окно закрыто)
  const [modalPromotion, setModalPromotion] = useState(null)
  const [error, setError] = useState("")

  // запрос выполняется один раз при открытии страницы
  useEffect(function () {
    fetch(API_URL)
      .then(readResponse)
      .then(function (data) { setPromotions(data) })
      .catch(function () {
        setError("Не удалось загрузить акции. Запущен ли сервер на порту 3000?")
      })
  }, [])

  function handleFormChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  function handleSubmit(e) {
    e.preventDefault() // отменяем перезагрузку страницы

    // POST-запрос с данными новой формы
    fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    })
      .then(readResponse)
      .then(function (newPromotion) {
        setPromotions([...promotions, newPromotion])
        setForm(emptyPromotion) // очищаем поля формы
        setError("")
      })
      .catch(function (err) { setError(err.message) })
  }

  function handleDelete(id) {
    // DELETE-запрос по адресу конкретной акции
    fetch(API_URL + "/" + id, { method: "DELETE" })
      .then(function (response) {
        if (!response.ok) {
          throw new Error("Не удалось удалить акцию")
        }
        // убираем удалённую акцию из локального списка
        setPromotions(promotions.filter(function (promotion) {
          return promotion.id !== id
        }))
        setError("")
      })
      .catch(function (err) { setError(err.message) })
  }

  // вызывается из модального окна кнопкой «Сохранить»
  function handleModalSave(id, newData) {
    // тот же PUT-запрос, что и при редактировании в строке
    fetch(API_URL + "/" + id, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newData),
    })
      .then(readResponse)
      .then(function (updatedPromotion) {
        // заменяем акцию в списке на обновлённую
        setPromotions(promotions.map(function (p) {
          return p.id === id ? updatedPromotion : p
        }))
        setModalPromotion(null) // закрываем окно после сохранения
        setError("")
      })
      .catch(function (err) { setError(err.message) })
  }

  return (
    <main className="page page--db">
      <section className="page-hero">
        <span className="section-eyebrow">База данных</span>
        <h2>Акции</h2>
        <p>
          Акции и скидки магазинов ТЦ «Галерея» хранятся в PostgreSQL —
          данные остаются на месте после обновления страницы (F5).
        </p>
      </section>

      <section className="form-section db-form">
        <h3>Добавить акцию</h3>
        <form onSubmit={handleSubmit}>
          <div className="db-form__grid">
            <div className="form-field">
              <label className="required" htmlFor="promo-title">Название акции</label>
              <input id="promo-title" name="title" value={form.title} onChange={handleFormChange} />
            </div>
            <div className="form-field">
              <label className="required" htmlFor="promo-shop">Магазин</label>
              <input id="promo-shop" name="shop_name" value={form.shop_name} onChange={handleFormChange} />
            </div>
            <div className="form-field">
              <label className="required" htmlFor="promo-discount">Скидка, %</label>
              <input id="promo-discount" name="discount" type="number" min="1" max="100" value={form.discount} onChange={handleFormChange} />
            </div>
            <div className="form-field">
              <label className="required" htmlFor="promo-min">Покупка от, ₽</label>
              <input id="promo-min" name="min_purchase" type="number" min="0" value={form.min_purchase} onChange={handleFormChange} />
            </div>
            <div className="form-field">
              <label htmlFor="promo-code">Промокод</label>
              <input id="promo-code" name="promo_code" value={form.promo_code} onChange={handleFormChange} />
            </div>
            <div className="form-field db-form__wide">
              <label htmlFor="promo-conditions">Условия</label>
              <textarea id="promo-conditions" name="conditions" rows="2" value={form.conditions} onChange={handleFormChange} />
            </div>
          </div>
          <div className="form-buttons">
            <button type="submit" className="btn">Добавить</button>
          </div>
        </form>
      </section>

      {error !== "" && <p className="form-status error">{error}</p>}

      <ul className="db-list">
        {promotions.map(function (promotion) {
          return (
            <li key={promotion.id} className="db-item">
              <div className="db-item__body">
                <span className="shop-card__category">−{promotion.discount}%</span>
                <h3>{promotion.title}</h3>
                <p className="db-item__meta">
                  {promotion.shop_name}
                  {/* min_purchase — NUMERIC, pg присылает его строкой, поэтому Number(...) */}
                  {Number(promotion.min_purchase) > 0 && " · при покупке от " + promotion.min_purchase + " ₽"}
                  {promotion.promo_code && " · промокод " + promotion.promo_code}
                </p>
                {promotion.conditions && <p>{promotion.conditions}</p>}
              </div>
              <div className="db-item__actions">
                <button type="button" className="btn btn-reset" onClick={function () { setModalPromotion(promotion) }}>
                  Редактировать
                </button>
                <button type="button" className="btn btn-danger" onClick={function () { handleDelete(promotion.id) }}>
                  Удалить
                </button>
              </div>
            </li>
          )
        })}
      </ul>

      {promotions.length === 0 && error === "" && (
        <p className="catalog-empty">Акций пока нет — добавьте первую.</p>
      )}

      {/* окно рисуется, только если modalPromotion не null */}
      {modalPromotion && (
        <PromotionEditModal
          promotion={modalPromotion}
          onSave={handleModalSave}
          onClose={function () { setModalPromotion(null) }}
        />
      )}
    </main>
  )
}

export default PromotionsScreen

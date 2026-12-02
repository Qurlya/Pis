// PromotionEditModal.jsx — модальное окно редактирования акции (подраздел 3.9).
// Получает акцию и две функции обратного вызова через props.
// Само на сервер ничего не отправляет: при «Сохранить» вызывает onSave,
// а PUT-запрос выполняет родительский компонент PromotionsScreen.

import { useEffect, useRef, useState } from "react"

function PromotionEditModal({ promotion, onSave, onClose }) {
  const dialogRef = useRef(null)
  useEffect(() => {
    const dialog = dialogRef.current
    dialog.showModal()
    return () => dialog.close()
  }, [])

  // своё состояние формы, отдельное от PromotionsScreen;
  // null (необязательное поле не заполнено) превращаем в "", числа — в строки
  const [form, setForm] = useState({
    title: promotion.title,
    shop_name: promotion.shop_name,
    discount: String(promotion.discount),
    min_purchase: String(promotion.min_purchase),
    promo_code: promotion.promo_code ?? "",
    conditions: promotion.conditions ?? "",
  })

  // обновляет одно поле черновика по атрибуту name у <input>
  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  function handleDialogClick(event) {
    const dialog = event.currentTarget
    if (event.target !== dialog) return

    // Браузер направляет клик по ::backdrop самому диалогу.
    const { left, right, top, bottom } = dialog.getBoundingClientRect()
    const { clientX, clientY } = event
    if (clientX < left || clientX >= right || clientY < top || clientY >= bottom) {
      onClose()
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className="modal-box db-modal"
      aria-labelledby="promo-modal-title"
      onClick={handleDialogClick}
      onCancel={onClose}
    >
      <h2 id="promo-modal-title">Редактировать акцию</h2>

      <div className="db-form__grid">
        <div className="form-field">
          <label>Название акции</label>
          <input name="title" value={form.title} onChange={handleChange} />
        </div>
        <div className="form-field">
          <label>Магазин</label>
          <input name="shop_name" value={form.shop_name} onChange={handleChange} />
        </div>
        <div className="form-field">
          <label>Скидка, %</label>
          <input name="discount" type="number" value={form.discount} onChange={handleChange} />
        </div>
        <div className="form-field">
          <label>Покупка от, ₽</label>
          <input name="min_purchase" type="number" value={form.min_purchase} onChange={handleChange} />
        </div>
        <div className="form-field">
          <label>Промокод</label>
          <input name="promo_code" value={form.promo_code} onChange={handleChange} />
        </div>
        <div className="form-field db-form__wide">
          <label>Условия</label>
          <textarea name="conditions" rows="2" value={form.conditions} onChange={handleChange} />
        </div>
      </div>

      <div className="db-item__actions">
        <button type="button" className="btn" onClick={function () { onSave(promotion.id, form) }}>
          Сохранить
        </button>
        <button type="button" className="btn btn-reset" onClick={onClose}>
          Отмена
        </button>
      </div>
    </dialog>
  )
}

export default PromotionEditModal

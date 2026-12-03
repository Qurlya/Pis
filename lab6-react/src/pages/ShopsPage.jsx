import { useState, useEffect } from "react"

const API_URL = "http://localhost:3000/shops"

const emptyShop = {
    name: "",
    category: "",
    floor: "",
    opening_hours: "",
    phone: "",
    description: "",
}

function toForm(shop) {
    return {
        name: shop.name,
        category: shop.category,
        floor: String(shop.floor),
        opening_hours: shop.opening_hours,
        phone: shop.phone ?? "",
        description: shop.description ?? "",
    }
}

function readResponse(response) {
    return response.json().then(function (data) {
        if (!response.ok) {
            throw new Error(data.error || "Ошибка сервера")
        }
        return data
    })
}

function ShopsPage() {
    const [shops, setShops] = useState([])
    const [form, setForm] = useState(emptyShop)
    const [editingId, setEditingId] = useState(null)
    const [editForm, setEditForm] = useState(emptyShop)
    const [error, setError] = useState("")

    useEffect(function () {
        fetch(API_URL)
            .then(readResponse)
            .then(function (data) { setShops(data) })
            .catch(function () {
                setError("Не удалось загрузить магазины. Запущен ли сервер на порту 3000?")
            })
    }, [])

    function handleFormChange(e) {
        setForm({ ...form, [e.target.name]: e.target.value })
    }

    function handleEditChange(e) {
        setEditForm({ ...editForm, [e.target.name]: e.target.value })
    }

    function handleSubmit(e) {
        e.preventDefault()

        fetch(API_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(form),
        })
            .then(readResponse)
            .then(function (newShop) {
                setShops([...shops, newShop])
                setForm(emptyShop)
                setError("")
            })
            .catch(function (err) { setError(err.message) })
    }

    function handleDelete(id) {
        fetch(API_URL + "/" + id, { method: "DELETE" })
            .then(function (response) {
                if (!response.ok) {
                    throw new Error("Не удалось удалить магазин")
                }
                setShops(shops.filter(function (shop) {
                    return shop.id !== id
                }))
                setError("")
            })
            .catch(function (err) { setError(err.message) })
    }

    function handleEditClick(shop) {
        setEditingId(shop.id)
        setEditForm(toForm(shop))
    }

    function handleCancel() {
        setEditingId(null)
    }

    function handleSave(id) {
        fetch(API_URL + "/" + id, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(editForm),
        })
            .then(readResponse)
            .then(function (updatedShop) {
                setShops(shops.map(function (s) {
                    return s.id === id ? updatedShop : s
                }))
                setEditingId(null)
                setError("")
            })
            .catch(function (err) { setError(err.message) })
    }

    return (
        <main className="page page--db">
            <section className="page-hero">
                <span className="section-eyebrow">База данных</span>
                <h2>Магазины</h2>
                <p>
                    Список магазинов ТЦ «Галерея» хранится в PostgreSQL — данные
                    остаются на месте после обновления страницы (F5).
                </p>
            </section>

            <section className="form-section db-form">
                <h3>Добавить магазин</h3>
                <form onSubmit={handleSubmit}>
                    <div className="db-form__grid">
                        <div className="form-field">
                            <label className="required" htmlFor="shop-name">Название</label>
                            <input id="shop-name" name="name" value={form.name} onChange={handleFormChange} />
                        </div>
                        <div className="form-field">
                            <label className="required" htmlFor="shop-category">Категория</label>
                            <input id="shop-category" name="category" placeholder="Одежда, Техника, Еда…" value={form.category} onChange={handleFormChange} />
                        </div>
                        <div className="form-field">
                            <label className="required" htmlFor="shop-floor">Этаж</label>
                            <input id="shop-floor" name="floor" type="number" value={form.floor} onChange={handleFormChange} />
                        </div>
                        <div className="form-field">
                            <label className="required" htmlFor="shop-hours">Часы работы</label>
                            <input id="shop-hours" name="opening_hours" placeholder="10:00–22:00" value={form.opening_hours} onChange={handleFormChange} />
                        </div>
                        <div className="form-field">
                            <label htmlFor="shop-phone">Телефон</label>
                            <input id="shop-phone" name="phone" value={form.phone} onChange={handleFormChange} />
                        </div>
                        <div className="form-field db-form__wide">
                            <label htmlFor="shop-description">Описание</label>
                            <textarea id="shop-description" name="description" rows="2" value={form.description} onChange={handleFormChange} />
                        </div>
                    </div>
                    <div className="form-buttons">
                        <button type="submit" className="btn">Добавить</button>
                    </div>
                </form>
            </section>

            {error !== "" && <p className="form-status error">{error}</p>}

            <ul className="db-list">
                {shops.map(function (shop) {
                    if (shop.id === editingId) {
                        return (
                            <li key={shop.id} className="db-item db-item--editing">
                                <div className="db-form__grid">
                                    <div className="form-field">
                                        <label>Название</label>
                                        <input name="name" value={editForm.name} onChange={handleEditChange} />
                                    </div>
                                    <div className="form-field">
                                        <label>Категория</label>
                                        <input name="category" value={editForm.category} onChange={handleEditChange} />
                                    </div>
                                    <div className="form-field">
                                        <label>Этаж</label>
                                        <input name="floor" type="number" value={editForm.floor} onChange={handleEditChange} />
                                    </div>
                                    <div className="form-field">
                                        <label>Часы работы</label>
                                        <input name="opening_hours" value={editForm.opening_hours} onChange={handleEditChange} />
                                    </div>
                                    <div className="form-field">
                                        <label>Телефон</label>
                                        <input name="phone" value={editForm.phone} onChange={handleEditChange} />
                                    </div>
                                    <div className="form-field db-form__wide">
                                        <label>Описание</label>
                                        <textarea name="description" rows="2" value={editForm.description} onChange={handleEditChange} />
                                    </div>
                                </div>
                                <div className="db-item__actions">
                                    <button type="button" className="btn" onClick={function () { handleSave(shop.id) }}>
                                        Сохранить
                                    </button>
                                    <button type="button" className="btn btn-reset" onClick={handleCancel}>
                                        Отмена
                                    </button>
                                </div>
                            </li>
                        )
                    }

                    return (
                        <li key={shop.id} className="db-item">
                            <div className="db-item__body">
                                <span className="shop-card__category">{shop.category}</span>
                                <h3>{shop.name}</h3>
                                <p className="db-item__meta">
                                    {shop.floor} этаж · {shop.opening_hours}
                                    {shop.phone && " · " + shop.phone}
                                </p>
                                {shop.description && <p>{shop.description}</p>}
                            </div>
                            <div className="db-item__actions">
                                <button type="button" className="btn btn-reset" onClick={function () { handleEditClick(shop) }}>
                                    Редактировать
                                </button>
                                <button type="button" className="btn btn-danger" onClick={function () { handleDelete(shop.id) }}>
                                    Удалить
                                </button>
                            </div>
                        </li>
                    )
                })}
            </ul>

            {shops.length === 0 && error === "" && (
                <p className="catalog-empty">Магазинов пока нет — добавьте первый.</p>
            )}
        </main>
    )
}

export default ShopsPage

"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { useMenu } from "@/src/context/MenuContext";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  ImagePlus,
  UtensilsCrossed,
  Tags,
  Eye,
  EyeOff,
  ChevronDown,
} from "lucide-react";


const emptyForm = {
  name: "",
  description: "",
  price: "",
  category: "",
  image: "",
  available: true,
  variations: "",
  addons: "",
};

export default function MenuManagementClient() {
  const {
    categories,
    setCategories,
    menuItems: items,
    setMenuItems: setItems,
  } = useMenu();
  const [activeCategory, setActiveCategory] = useState("All Items");
  const [search, setSearch] = useState("");
  const [availabilityFilter, setAvailabilityFilter] = useState("All");
  const [showItemModal, setShowItemModal] = useState(false);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [categoryName, setCategoryName] = useState("");

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const matchesCategory =
        activeCategory === "All Items" || item.category === activeCategory;

      const matchesSearch =
        item.name.toLowerCase().includes(search.toLowerCase()) ||
        item.category.toLowerCase().includes(search.toLowerCase());

      const matchesAvailability =
        availabilityFilter === "All" ||
        (availabilityFilter === "Available" && item.available) ||
        (availabilityFilter === "Unavailable" && !item.available);

      return matchesCategory && matchesSearch && matchesAvailability;
    });
  }, [items, activeCategory, search, availabilityFilter]);

  const availableCount = items.filter((item) => item.available).length;
  const unavailableCount = items.length - availableCount;

  function openAddItem() {
    setEditingItem(null);
    setForm({
      ...emptyForm,
      category:
        activeCategory !== "All Items"
          ? activeCategory
          : categories[1]?.name || "",
    });
    setShowItemModal(true);
  }

  function openEditItem(item) {
    setEditingItem(item);
    setForm({
      name: item.name,
      description: item.description,
      price: String(item.price),
      category: item.category,
      image: item.image || "",
      available: item.available,
      variations: (item.variations || []).join(", "),
      addons: (item.addons || []).join(", "),
    });
    setShowItemModal(true);
  }

  function saveItem(e) {
    e.preventDefault();

    if (!form.name.trim() || !form.price || !form.category) {
      alert("Please fill in item name, price and category.");
      return;
    }

    const itemData = {
      name: form.name.trim(),
      description: form.description.trim(),
      price: Number(form.price),
      category: form.category,
      image: form.image.trim(),
      available: form.available,
      variations: form.variations
        .split(",")
        .map((value) => value.trim())
        .filter(Boolean),
      addons: form.addons
        .split(",")
        .map((value) => value.trim())
        .filter(Boolean),
    };

    if (editingItem) {
      setItems((prev) =>
        prev.map((item) =>
          item.id === editingItem.id ? { ...item, ...itemData } : item
        )
      );
    } else {
      setItems((prev) => [
        { id: Date.now(), ...itemData },
        ...prev,
      ]);
    }

    setShowItemModal(false);
    setEditingItem(null);
    setForm(emptyForm);
  }

  function deleteItem(id) {
    if (!window.confirm("Are you sure you want to delete this item?")) return;
    setItems((prev) => prev.filter((item) => item.id !== id));
  }

  function toggleAvailability(id) {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, available: !item.available } : item
      )
    );
  }

  function addCategory(e) {
    e.preventDefault();

    const name = categoryName.trim();

    if (!name) return;

    const exists = categories.some(
      (category) => category.name.toLowerCase() === name.toLowerCase()
    );

    if (exists) {
      alert("This category already exists.");
      return;
    }

    setCategories((prev) => [
      ...prev,
      { id: Date.now(), name },
    ]);

    setCategoryName("");
    setShowCategoryModal(false);
  }

  function deleteCategory(category) {
    if (category.name === "All Items") return;

    const hasItems = items.some((item) => item.category === category.name);

    if (hasItems) {
      alert("This category contains menu items. Move or delete those items first.");
      return;
    }

    if (!window.confirm(`Delete ${category.name} category?`)) return;

    setCategories((prev) =>
      prev.filter((item) => item.id !== category.id)
    );

    if (activeCategory === category.name) {
      setActiveCategory("All Items");
    }
  }

  return (
    <div className="min-h-screen bg-[#F7F8F5] p-4 md:p-7">
      {/* Header */}
      <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-[#234B3E] md:text-3xl">
            Menu Management
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage your restaurant menu, categories and item availability.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setShowCategoryModal(true)}
            className="flex items-center gap-2 rounded-xl border border-[#234B3E] bg-white px-4 py-3 text-sm font-semibold text-[#234B3E] transition hover:bg-[#EDF3EF]"
          >
            <Tags size={17} />
            Add Category
          </button>

          <button
            onClick={openAddItem}
            className="flex items-center gap-2 rounded-xl bg-[#234B3E] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#18392F]"
          >
            <Plus size={18} />
            Add Menu Item
          </button>
        </div>
      </div>

      {/* Statistics */}
      <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          title="Total Menu Items"
          value={items.length}
          icon={<UtensilsCrossed size={21} />}
        />
        <StatCard
          title="Available Items"
          value={availableCount}
          icon={<Eye size={21} />}
        />
        <StatCard
          title="Unavailable Items"
          value={unavailableCount}
          icon={<EyeOff size={21} />}
        />
      </div>

      {/* Categories */}
      <section className="mb-6 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="font-bold text-[#234B3E]">Menu Categories</h2>
            <p className="mt-1 text-xs text-gray-400">
              Select a category to filter menu items.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {categories.map((category) => (
            <div
              key={category.id}
              className={`group flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition ${
                activeCategory === category.name
                  ? "border-[#234B3E] bg-[#234B3E] text-white"
                  : "border-gray-200 bg-white text-gray-600 hover:border-[#234B3E]"
              }`}
            >
              <button onClick={() => setActiveCategory(category.name)}>
                {category.name}
              </button>

              {category.name !== "All Items" && (
                <button
                  onClick={() => deleteCategory(category)}
                  title="Delete category"
                  className="opacity-70 transition hover:text-red-300 hover:opacity-100"
                >
                  <X size={14} />
                </button>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Search and filters */}
      <div className="mb-5 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search menu items..."
            className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-11 pr-4 text-sm outline-none transition focus:border-[#234B3E]"
          />
        </div>

        <div className="relative sm:w-52">
          <select
            value={availabilityFilter}
            onChange={(e) => setAvailabilityFilter(e.target.value)}
            className="w-full appearance-none rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-600 outline-none focus:border-[#234B3E]"
          >
            <option value="All">All Availability</option>
            <option value="Available">Available</option>
            <option value="Unavailable">Unavailable</option>
          </select>
          <ChevronDown
            size={16}
            className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"
          />
        </div>
      </div>

      {/* Menu item cards */}
      {filteredItems.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-gray-300 bg-white py-16 text-center">
          <UtensilsCrossed className="mx-auto mb-3 text-gray-300" size={36} />
          <h3 className="font-semibold text-gray-600">No menu items found</h3>
          <p className="mt-1 text-sm text-gray-400">
            Try another search or add a new menu item.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {filteredItems.map((item) => (
            <article
              key={item.id}
              className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <div className="relative flex h-44 items-center justify-center overflow-hidden bg-[#EEF1EB]">
                {item.image ? (
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
                    className="object-cover"
                  />
                ) : (
                  <div className="text-center text-[#A4B5A9]">
                    <ImagePlus size={35} className="mx-auto mb-2" />
                    <span className="text-xs">No image added</span>
                  </div>
                )}

                <span
                  className={`absolute right-3 top-3 rounded-full px-3 py-1 text-xs font-semibold ${
                    item.available
                      ? "bg-green-100 text-green-700"
                      : "bg-red-100 text-red-600"
                  }`}
                >
                  {item.available ? "Available" : "Unavailable"}
                </span>
              </div>

              <div className="p-5">
                <div className="mb-2 flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-bold text-[#234B3E]">
                      {item.name}
                    </h3>
                    <p className="mt-1 text-xs font-medium text-[#B18B50]">
                      {item.category}
                    </p>
                  </div>

                  <p className="whitespace-nowrap font-bold text-[#234B3E]">
                    Rs. {item.price.toLocaleString()}
                  </p>
                </div>

                <p className="mb-4 min-h-10 text-sm leading-5 text-gray-500">
                  {item.description || "No description added."}
                </p>

                {(item.variations || []).length > 0 && (
                  <div className="mb-2">
                    <p className="text-xs font-semibold text-gray-500">
                      Variations
                    </p>
                    <div className="mt-1 flex flex-wrap gap-1">
                      {item.variations.map((variation) => (
                        <span
                          key={variation}
                          className="rounded-md bg-gray-100 px-2 py-1 text-xs text-gray-600"
                        >
                          {variation}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {(item.addons || []).length > 0 && (
                  <div className="mb-4">
                    <p className="text-xs font-semibold text-gray-500">
                      Add-ons
                    </p>
                    <div className="mt-1 flex flex-wrap gap-1">
                      {item.addons.map((addon) => (
                        <span
                          key={addon}
                          className="rounded-md bg-[#F7F2E9] px-2 py-1 text-xs text-[#96733E]"
                        >
                          {addon}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-4">
                  <button
                    onClick={() => toggleAvailability(item.id)}
                    className={`text-xs font-semibold ${
                      item.available ? "text-red-500" : "text-green-700"
                    }`}
                  >
                    {item.available ? "Mark Unavailable" : "Mark Available"}
                  </button>

                  <div className="flex gap-2">
                    <button
                      onClick={() => openEditItem(item)}
                      title="Edit item"
                      className="rounded-lg bg-[#EEF3EF] p-2 text-[#234B3E] transition hover:bg-[#DCE8DF]"
                    >
                      <Pencil size={16} />
                    </button>

                    <button
                      onClick={() => deleteItem(item.id)}
                      title="Delete item"
                      className="rounded-lg bg-red-50 p-2 text-red-500 transition hover:bg-red-100"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Add/Edit Item Modal */}
      {showItemModal && (
        <Modal
          title={editingItem ? "Edit Menu Item" : "Add New Menu Item"}
          onClose={() => setShowItemModal(false)}
        >
          <form onSubmit={saveItem} className="space-y-4">
            <FormField label="Item Name *">
              <input
                required
                value={form.name}
                onChange={(e) =>
                  setForm({ ...form, name: e.target.value })
                }
                placeholder="e.g. Chicken Burger"
                className="form-input"
              />
            </FormField>

            <FormField label="Description">
              <textarea
                rows={3}
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                placeholder="Write a short description..."
                className="form-input resize-none"
              />
            </FormField>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField label="Price (Rs.) *">
                <input
                  required
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.price}
                  onChange={(e) =>
                    setForm({ ...form, price: e.target.value })
                  }
                  placeholder="450"
                  className="form-input"
                />
              </FormField>

              <FormField label="Category *">
                <select
                  required
                  value={form.category}
                  onChange={(e) =>
                    setForm({ ...form, category: e.target.value })
                  }
                  className="form-input"
                >
                  <option value="">Select category</option>
                  {categories
                    .filter((category) => category.name !== "All Items")
                    .map((category) => (
                      <option key={category.id} value={category.name}>
                        {category.name}
                      </option>
                    ))}
                </select>
              </FormField>
            </div>

            <FormField label="Image URL">
              <input
                value={form.image}
                onChange={(e) =>
                  setForm({ ...form, image: e.target.value })
                }
                placeholder="https://example.com/image.jpg"
                className="form-input"
              />
            </FormField>

            <FormField label="Variations (comma separated)">
              <input
                value={form.variations}
                onChange={(e) =>
                  setForm({ ...form, variations: e.target.value })
                }
                placeholder="Regular, Medium, Large"
                className="form-input"
              />
            </FormField>

            <FormField label="Add-ons (comma separated)">
              <input
                value={form.addons}
                onChange={(e) =>
                  setForm({ ...form, addons: e.target.value })
                }
                placeholder="Extra Cheese, Extra Sauce"
                className="form-input"
              />
            </FormField>

            <label className="flex cursor-pointer items-center gap-3 rounded-xl bg-[#F5F7F3] p-3">
              <input
                type="checkbox"
                checked={form.available}
                onChange={(e) =>
                  setForm({ ...form, available: e.target.checked })
                }
                className="h-4 w-4 accent-[#234B3E]"
              />
              <span className="text-sm font-medium text-[#234B3E]">
                Available for ordering
              </span>
            </label>

            <div className="flex justify-end gap-3 border-t border-gray-100 pt-4">
              <button
                type="button"
                onClick={() => setShowItemModal(false)}
                className="rounded-xl border border-gray-200 px-5 py-2.5 text-sm font-semibold text-gray-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-[#234B3E] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#18392F]"
              >
                {editingItem ? "Save Changes" : "Add Item"}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Add Category Modal */}
      {showCategoryModal && (
        <Modal
          title="Add New Category"
          onClose={() => setShowCategoryModal(false)}
        >
          <form onSubmit={addCategory} className="space-y-5">
            <FormField label="Category Name">
              <input
                required
                autoFocus
                value={categoryName}
                onChange={(e) => setCategoryName(e.target.value)}
                placeholder="e.g. Pasta"
                className="form-input"
              />
            </FormField>

            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowCategoryModal(false)}
                className="rounded-xl border border-gray-200 px-5 py-2.5 text-sm font-semibold text-gray-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-[#234B3E] px-5 py-2.5 text-sm font-semibold text-white"
              >
                Add Category
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}

function StatCard({ title, value, icon }) {
  return (
    <div className="flex items-center gap-4 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="rounded-xl bg-[#EAF0EB] p-3 text-[#234B3E]">
        {icon}
      </div>
      <div>
        <p className="text-sm text-gray-500">{title}</p>
        <h3 className="mt-1 text-2xl font-bold text-[#234B3E]">{value}</h3>
      </div>
    </div>
  );
}

function Modal({ title, children, onClose }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-xl font-bold text-[#234B3E]">{title}</h2>
          <button
            onClick={onClose}
            className="rounded-lg p-2 text-gray-400 hover:bg-gray-100"
          >
            <X size={20} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

function FormField({ label, children }) {
  return (
    <div>
      <label className="mb-2 block text-sm font-semibold text-gray-700">
        {label}
      </label>
      {children}
    </div>
  );
}

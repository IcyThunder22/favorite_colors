"use client"

import { useEffect, useMemo, useState } from "react"
import { supabase } from "@/lib/supabaseClient"

type Person = {
  id: number
  name: string
  favorite_color: string
}

export default function Home() {
  const [people, setPeople] = useState<Person[]>([])
  const [name, setName] = useState("")
  const [color, setColor] = useState("")

  const [editingPerson, setEditingPerson] = useState<Person | null>(null)
  const [editName, setEditName] = useState("")
  const [editColor, setEditColor] = useState("")

  const [isLoading, setIsLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  // Some fun preset colors for the "Random color" button
  const funColors = [
    "red",
    "orange",
    "gold",
    "yellow",
    "green",
    "teal",
    "blue",
    "navy",
    "purple",
    "pink",
    "hotpink",
    "#FF6B6B",
    "#4ECDC4",
    "#FFD166",
    "#5E60CE",
  ]

  useEffect(() => {
    fetchPeople()
  }, [])

  async function fetchPeople() {
    setIsLoading(true)
    setErrorMessage(null)

    const { data, error } = await supabase.from("thePeople").select("*")

    if (error) {
      console.error("Error fetching data:", error)
      setErrorMessage("Could not load data. Please try again.")
    } else {
      // Sort by id so the list feels consistent
      const sorted = (data || []).sort((a: Person, b: Person) => a.id - b.id)
      setPeople(sorted)
    }

    setIsLoading(false)
  }

  async function addPerson() {
    if (!name.trim() || !color.trim()) return
    setErrorMessage(null)

    const { error } = await supabase
      .from("thePeople")
      .insert([{ name: name.trim(), favorite_color: color.trim() }])

    if (error) {
      console.error("Error inserting data:", error)
      setErrorMessage("Could not add person. Please try again.")
      return
    }

    setName("")
    setColor("")
    fetchPeople()
  }

  async function deletePerson(id: number) {
    setErrorMessage(null)
    const { error } = await supabase.from("thePeople").delete().eq("id", id)

    if (error) {
      console.error("Error deleting data:", error)
      setErrorMessage("Could not delete entry. Please try again.")
      return
    }

    // Optimistic update or refetch
    setPeople((prev) => prev.filter((p) => p.id !== id))
  }

  function startEditing(person: Person) {
    setEditingPerson(person)
    setEditName(person.name)
    setEditColor(person.favorite_color)
  }

  function cancelEditing() {
    setEditingPerson(null)
    setEditName("")
    setEditColor("")
  }

  async function saveEdit() {
    if (!editingPerson) return
    if (!editName.trim() || !editColor.trim()) return

    setErrorMessage(null)

    const { error } = await supabase
      .from("thePeople")
      .update({
        name: editName.trim(),
        favorite_color: editColor.trim(),
      })
      .eq("id", editingPerson.id)

    if (error) {
      console.error("Error updating data:", error)
      setErrorMessage("Could not save changes. Please try again.")
      return
    }

    setEditingPerson(null)
    setEditName("")
    setEditColor("")
    fetchPeople()
  }

  function pickRandomColor() {
    const random =
      funColors[Math.floor(Math.random() * funColors.length)] || "skyblue"
    setColor(random)
  }

  // Color statistics
  const colorStats = useMemo(() => {
    const counts: Record<string, number> = {}
    for (const p of people) {
      const c = p.favorite_color?.trim().toLowerCase()
      if (!c) continue
      counts[c] = (counts[c] || 0) + 1
    }
    const entries = Object.entries(counts).sort((a, b) => b[1] - a[1])
    const mostPopularColor = entries[0]?.[0] ?? null
    const uniqueColorCount = entries.length
    return { counts, entries, mostPopularColor, uniqueColorCount }
  }, [people])

  const totalPeople = people.length

  return (
    <main className="min-h-screen bg-slate-100 flex items-center justify-center py-10 px-4">
      <div className="max-w-4xl w-full bg-white rounded-2xl shadow-lg p-6 md:p-8 space-y-6">
        {/* Header */}
        <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-800">
              Favorite Colors
            </h1>
            <p className="text-slate-500 mt-1">
              Add people, track their favorite colors, and see which colors win.
            </p>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-3 text-center text-xs md:text-sm">
            <div className="bg-slate-50 rounded-xl px-3 py-2 shadow-sm">
              <div className="font-semibold text-slate-700">Total People</div>
              <div className="text-xl font-bold text-slate-900">
                {totalPeople}
              </div>
            </div>
            <div className="bg-slate-50 rounded-xl px-3 py-2 shadow-sm">
              <div className="font-semibold text-slate-700">Unique Colors</div>
              <div className="text-xl font-bold text-slate-900">
                {colorStats.uniqueColorCount}
              </div>
            </div>
            <div className="bg-slate-50 rounded-xl px-3 py-2 shadow-sm">
              <div className="font-semibold text-slate-700">Top Color</div>
              <div className="text-sm font-semibold text-slate-900 truncate">
                {colorStats.mostPopularColor ?? "—"}
              </div>
            </div>
          </div>
        </header>

        {/* Error message */}
        {errorMessage && (
          <div className="rounded-xl bg-red-50 border border-red-200 text-red-700 px-4 py-2 text-sm">
            {errorMessage}
          </div>
        )}

        {/* Add form */}
        <section className="bg-slate-50 rounded-2xl p-4 md:p-5 shadow-sm space-y-4">
          <h2 className="text-lg font-semibold text-slate-800">
            Add a new favorite
          </h2>
          <div className="flex flex-col md:flex-row gap-3 md:items-center">
            <input
              className="flex-1 border border-slate-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <div className="flex-1 flex gap-2 items-center">
              <input
                className="flex-1 border border-slate-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Favorite color (e.g. blue or #4ECDC4)"
                value={color}
                onChange={(e) => setColor(e.target.value)}
              />
              {/* Color preview box */}
              <div
                className="w-10 h-10 rounded-full border border-slate-300"
                style={{
                  backgroundColor: color || "#e5e7eb",
                }}
                title={color || "Color preview"}
              />
            </div>
          </div>
          <div className="flex flex-wrap gap-2 justify-between">
            <div className="flex gap-2">
              <button
                onClick={addPerson}
                className="inline-flex items-center justify-center rounded-xl bg-blue-600 text-white text-sm font-semibold px-4 py-2 hover:bg-blue-700 transition-colors"
              >
                Add
              </button>
              <button
                type="button"
                onClick={pickRandomColor}
                className="inline-flex items-center justify-center rounded-xl border border-slate-300 text-slate-700 text-sm font-medium px-3 py-2 hover:bg-slate-100 transition-colors"
              >
                Random color
              </button>
            </div>
            {isLoading && (
              <span className="text-xs text-slate-500 self-center">
                Refreshing list…
              </span>
            )}
          </div>
        </section>

        {/* Edit section */}
        {editingPerson && (
          <section className="bg-amber-50 border border-amber-200 rounded-2xl p-4 md:p-5 shadow-sm space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg font-semibold text-amber-900">
                Editing {editingPerson.name}
              </h2>
              <button
                onClick={cancelEditing}
                className="text-xs font-medium text-amber-800 underline"
              >
                Cancel
              </button>
            </div>
            <div className="flex flex-col md:flex-row gap-3 md:items-center">
              <input
                className="flex-1 border border-amber-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 bg-white"
                placeholder="Name"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
              />
              <div className="flex-1 flex items-center gap-2">
                <input
                  className="flex-1 border border-amber-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 bg-white"
                  placeholder="Favorite color"
                  value={editColor}
                  onChange={(e) => setEditColor(e.target.value)}
                />
                <div
                  className="w-10 h-10 rounded-full border border-amber-300"
                  style={{
                    backgroundColor: editColor || "#fef3c7",
                  }}
                  title={editColor || "Color preview"}
                />
              </div>
            </div>
            <button
              onClick={saveEdit}
              className="inline-flex items-center justify-center rounded-xl bg-amber-600 text-white text-sm font-semibold px-4 py-2 hover:bg-amber-700 transition-colors"
            >
              Save changes
            </button>
          </section>
        )}

        {/* List of people */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-800">
              All favorites
            </h2>
            <button
              onClick={fetchPeople}
              className="text-xs text-slate-500 underline hover:text-slate-700"
            >
              Refresh
            </button>
          </div>

          {people.length === 0 ? (
            <p className="text-sm text-slate-500">
              No favorites yet. Add someone above to get started.
            </p>
          ) : (
            <div className="space-y-3">
              {people.map((p) => (
                <div
                  key={p.id}
                  className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 bg-slate-50 rounded-2xl px-4 py-3 shadow-sm border-l-4 hover:shadow-md transition-shadow"
                  style={{
                    borderColor: p.favorite_color || "#cbd5f5",
                  }}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="w-9 h-9 rounded-full border border-slate-300 shrink-0"
                      style={{
                        backgroundColor: p.favorite_color || "#e5e7eb",
                      }}
                    />
                    <div>
                      <div className="font-semibold text-slate-800">
                        {p.name}
                      </div>
                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <span>Favorite color:</span>
                        <span className="inline-flex items-center gap-1 rounded-full border border-slate-300 bg-white px-2 py-0.5">
                          <span
                            className="w-2 h-2 rounded-full"
                            style={{
                              backgroundColor: p.favorite_color || "#e5e7eb",
                            }}
                          />
                          <span className="font-medium">
                            {p.favorite_color}
                          </span>
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => startEditing(p)}
                      className="text-xs md:text-sm rounded-xl border border-slate-300 px-3 py-1.5 text-slate-700 hover:bg-slate-100 transition-colors"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => deletePerson(p.id)}
                      className="text-xs md:text-sm rounded-xl bg-red-500 text-white px-3 py-1.5 hover:bg-red-600 transition-colors"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Optional: color frequency list to make it extra nerdy/unique */}
        {colorStats.entries.length > 0 && (
          <section className="pt-2 border-t border-slate-200">
            <h3 className="text-sm font-semibold text-slate-700 mb-2">
              Color frequency
            </h3>
            <div className="flex flex-wrap gap-2">
              {colorStats.entries.map(([colorName, count]) => (
                <span
                  key={colorName}
                  className="inline-flex items-center gap-2 rounded-full bg-slate-50 border border-slate-200 px-3 py-1 text-xs text-slate-700"
                >
                  <span
                    className="w-3 h-3 rounded-full border border-slate-300"
                    style={{ backgroundColor: colorName }}
                  />
                  <span className="font-medium">{colorName}</span>
                  <span className="text-slate-500">({count})</span>
                </span>
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  )
}

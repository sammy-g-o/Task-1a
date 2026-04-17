"use strict"

const wrapper = document.querySelector('.wrapper')
const viewMode = document.querySelector('.view-mode')
const editForm = document.querySelector('[data-testid="test-todo-edit-form"]')

const completeToggle = document.querySelector('[data-testid="test-todo-complete-toggle"]')
const statusControl = document.querySelector('[data-testid="test-todo-status-control"]')
const statusDisplay = document.querySelector('[data-testid="test-todo-status"]')
const priorityDisplay = document.querySelector('[data-testid="test-todo-priority"]')
const priorityIndicator = document.querySelector('[data-testid="test-todo-priority-indicator"]')
const titleEl = document.querySelector('[data-testid="test-todo-title"]')
const descriptionEl = document.querySelector('[data-testid="test-todo-description"]')
const collapsible = document.querySelector('[data-testid="test-todo-collapsible-section"]')
const expandToggle = document.querySelector('[data-testid="test-todo-expand-toggle"]')
const expandLabel = expandToggle.querySelector('.expand-label')
const dueDateEl = document.querySelector('[data-testid="test-todo-due-date"]')
const timeRemainingEl = document.querySelector('[data-testid="test-todo-time-remaining"]')
const overdueIndicator = document.querySelector('[data-testid="test-todo-overdue-indicator"]')
const editBtn = document.querySelector('[data-testid="test-todo-edit-button"]')
const deleteBtn = document.querySelector('[data-testid="test-todo-delete-button"]')
const saveBtn = document.querySelector('[data-testid="test-todo-save-button"]')
const cancelBtn = document.querySelector('[data-testid="test-todo-cancel-button"]')

const editTitleInput = document.querySelector('[data-testid="test-todo-edit-title-input"]')
const editDescInput = document.querySelector('[data-testid="test-todo-edit-description-input"]')
const editPrioritySelect = document.querySelector('[data-testid="test-todo-edit-priority-select"]')
const editDueDateInput = document.querySelector('[data-testid="test-todo-edit-due-date-input"]')

const COLLAPSE_THRESHOLD = 120
const TIME_UPDATE_MS = 45 * 1000
const STATUS_KEY = { 'Pending': 'pending', 'In Progress': 'in-progress', 'Done': 'done' }
const PRIORITY_KEY = { 'Low': 'low', 'Medium': 'medium', 'High': 'high' }

const state = {
    title: titleEl.textContent.trim(),
    description: descriptionEl.textContent.trim(),
    status: statusControl.value,
    priority: priorityDisplay.textContent.trim(),
    dueDate: dueDateEl.getAttribute('datetime'),
}

let timeInterval = null
let snapshot = null

function applyState() {
    titleEl.textContent = state.title
    descriptionEl.textContent = state.description
    statusDisplay.textContent = state.status
    statusControl.value = state.status
    priorityDisplay.textContent = state.priority
    dueDateEl.setAttribute('datetime', state.dueDate)
    dueDateEl.textContent = formatDueDate(state.dueDate)

    wrapper.dataset.status = STATUS_KEY[state.status]
    wrapper.dataset.priority = PRIORITY_KEY[state.priority]

    completeToggle.checked = state.status === 'Done'
    titleEl.classList.toggle('complete', state.status === 'Done')

    updateTimeRemaining()
    startOrStopTimer()
}

function formatDueDate(iso) {
    const d = new Date(iso)
    if (Number.isNaN(d.getTime())) return ''
    return d.toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })
}

function getTimeRemaining(dueMs) {
    const diff = dueMs - Date.now()
    const abs = Math.abs(diff)
    const MIN = 60 * 1000, HOUR = 60 * MIN, DAY = 24 * HOUR
    const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`

    if (abs < MIN) return diff < 0 ? 'Overdue' : 'Due now'
    if (diff < 0) {
        if (abs < HOUR) return `Overdue by ${plural(Math.floor(abs / MIN), 'minute')}`
        if (abs < DAY) return `Overdue by ${plural(Math.floor(abs / HOUR), 'hour')}`
        return `Overdue by ${plural(Math.floor(abs / DAY), 'day')}`
    }
    if (diff < HOUR) return `Due in ${plural(Math.floor(diff / MIN), 'minute')}`
    if (diff < DAY) return `Due in ${plural(Math.floor(diff / HOUR), 'hour')}`
    return `Due in ${plural(Math.floor(diff / DAY), 'day')}`
}

function updateTimeRemaining() {
    if (state.status === 'Done') {
        timeRemainingEl.textContent = 'Completed'
        overdueIndicator.hidden = true
        wrapper.classList.remove('is-overdue')
        return
    }
    const dueMs = Date.parse(state.dueDate)
    const isOverdue = dueMs < Date.now()
    timeRemainingEl.textContent = getTimeRemaining(dueMs)
    overdueIndicator.hidden = !isOverdue
    wrapper.classList.toggle('is-overdue', isOverdue)
}

function startOrStopTimer() {
    if (timeInterval) { clearInterval(timeInterval); timeInterval = null }
    if (state.status !== 'Done') {
        timeInterval = setInterval(updateTimeRemaining, TIME_UPDATE_MS)
    }
}

function setExpanded(expanded) {
    collapsible.classList.toggle('is-collapsed', !expanded)
    expandToggle.setAttribute('aria-expanded', String(expanded))
    expandLabel.textContent = expanded ? 'Show less' : 'Show more'
}

function initExpandState() {
    const shouldCollapse = state.description.length > COLLAPSE_THRESHOLD
    if (!shouldCollapse) {
        expandToggle.hidden = true
        collapsible.classList.remove('is-collapsed')
        expandToggle.setAttribute('aria-expanded', 'true')
    } else {
        expandToggle.hidden = false
        setExpanded(false)
    }
}

completeToggle.addEventListener('change', () => {
    if (completeToggle.checked) {
        state.status = 'Done'
    } else if (state.status === 'Done') {
        state.status = 'Pending'
    }
    applyState()
})

statusControl.addEventListener('change', () => {
    state.status = statusControl.value
    applyState()
})

expandToggle.addEventListener('click', () => {
    const expanded = expandToggle.getAttribute('aria-expanded') === 'true'
    setExpanded(!expanded)
})

function openEditMode() {
    snapshot = { ...state }
    editTitleInput.value = state.title
    editDescInput.value = state.description
    editPrioritySelect.value = state.priority
    editDueDateInput.value = state.dueDate
    viewMode.hidden = true
    editForm.hidden = false
    editTitleInput.focus()
}

function closeEditMode(restore) {
    if (restore && snapshot) Object.assign(state, snapshot)
    snapshot = null
    editForm.hidden = true
    viewMode.hidden = false
    applyState()
    initExpandState()
    editBtn.focus()
}

editBtn.addEventListener('click', openEditMode)
cancelBtn.addEventListener('click', () => closeEditMode(true))

editForm.addEventListener('submit', (e) => {
    e.preventDefault()
    const newTitle = editTitleInput.value.trim()
    if (!newTitle) { editTitleInput.focus(); return }
    state.title = newTitle
    state.description = editDescInput.value.trim()
    state.priority = editPrioritySelect.value
    state.dueDate = editDueDateInput.value || state.dueDate
    closeEditMode(false)
})

deleteBtn.addEventListener('click', () => {
    if (timeInterval) clearInterval(timeInterval)
    document.querySelector('[data-testid="test-todo-card"]').remove()
})

editForm.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { e.preventDefault(); closeEditMode(true) }
})

applyState()
initExpandState()


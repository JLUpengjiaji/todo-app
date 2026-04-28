import { useState, useEffect } from 'react'
import './App.css'

// 待办事项类型定义
interface Todo {
  id: number
  content: string
  completed: boolean
  createdAt: string
}

// 筛选类型
type FilterType = 'all' | 'active' | 'completed'

const STORAGE_KEY = 'todo-app-data'

function App() {
  // 待办列表状态
  const [todos, setTodos] = useState<Todo[]>([])
  // 输入框内容
  const [inputValue, setInputValue] = useState('')
  // 当前筛选类型
  const [filter, setFilter] = useState<FilterType>('all')

  // 从 localStorage 加载数据
  useEffect(() => {
    const savedTodos = localStorage.getItem(STORAGE_KEY)
    if (savedTodos) {
      try {
        setTodos(JSON.parse(savedTodos))
      } catch (e) {
        console.error('Failed to parse todos:', e)
      }
    }
  }, [])

  // 保存数据到 localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos))
  }, [todos])

  // 添加新待办
  const addTodo = () => {
    if (!inputValue.trim()) return

    const newTodo: Todo = {
      id: Date.now(),
      content: inputValue.trim(),
      completed: false,
      createdAt: new Date().toISOString()
    }

    setTodos([newTodo, ...todos])
    setInputValue('')
  }

  // 切换完成状态
  const toggleTodo = (id: number) => {
    setTodos(todos.map(todo => 
      todo.id === id ? { ...todo, completed: !todo.completed } : todo
    ))
  }

  // 删除待办
  const deleteTodo = (id: number) => {
    setTodos(todos.filter(todo => todo.id !== id))
  }

  // 根据筛选条件过滤待办
  const filteredTodos = todos.filter(todo => {
    if (filter === 'active') return !todo.completed
    if (filter === 'completed') return todo.completed
    return true
  })

  // 格式化时间
  const formatTime = (isoString: string) => {
    const date = new Date(isoString)
    return date.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  return (
    <div className="app">
      <div className="container">
        <h1 className="title">待办事项管理</h1>

        {/* 输入区域 */}
        <div className="input-section">
          <input
            type="text"
            className="todo-input"
            placeholder="输入待办事项..."
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && addTodo()}
          />
          <button className="add-btn" onClick={addTodo}>
            新增
          </button>
        </div>

        {/* 筛选按钮 */}
        <div className="filter-section">
          <button
            className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
            onClick={() => setFilter('all')}
          >
            全部 ({todos.length})
          </button>
          <button
            className={`filter-btn ${filter === 'active' ? 'active' : ''}`}
            onClick={() => setFilter('active')}
          >
            未完成 ({todos.filter(t => !t.completed).length})
          </button>
          <button
            className={`filter-btn ${filter === 'completed' ? 'active' : ''}`}
            onClick={() => setFilter('completed')}
          >
            已完成 ({todos.filter(t => t.completed).length})
          </button>
        </div>

        {/* 待办列表 */}
        <div className="todo-list">
          {filteredTodos.length === 0 ? (
            <div className="empty-state">
              {filter === 'all' ? '暂无待办事项，添加一个吧！' : 
               filter === 'active' ? '暂无未完成的待办事项' : 
               '暂无已完成的待办事项'}
            </div>
          ) : (
            filteredTodos.map(todo => (
              <div key={todo.id} className={`todo-item ${todo.completed ? 'completed' : ''}`}>
                <div className="todo-content">
                  <input
                    type="checkbox"
                    className="todo-checkbox"
                    checked={todo.completed}
                    onChange={() => toggleTodo(todo.id)}
                  />
                  <div className="todo-text">
                    <span className="todo-content-text">{todo.content}</span>
                    <span className="todo-time">{formatTime(todo.createdAt)}</span>
                  </div>
                </div>
                <div className="todo-actions">
                  <button
                    className={`toggle-btn ${todo.completed ? 'undo' : ''}`}
                    onClick={() => toggleTodo(todo.id)}
                  >
                    {todo.completed ? '取消完成' : '完成'}
                  </button>
                  <button
                    className="delete-btn"
                    onClick={() => deleteTodo(todo.id)}
                  >
                    删除
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}

export default App

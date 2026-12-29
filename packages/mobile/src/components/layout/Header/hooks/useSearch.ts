import { useCallback, useEffect, useRef, useState } from 'react'

import { useReady } from '@/app/hooks'
import type { SearchInputListItem, SearchInputType } from '@/components/material/SearchInput'
import { executeCommand, getLastUsedCommands, setLastUsedCommand } from '@/viewModules/command/actions'
import { commandEvent } from '@/viewModules/command/event'
import { useCommands } from '@/viewModules/command/reactive'
import { setSearchInputActive, setSearchInputRect } from '@/viewModules/page/store/commit'
import { pageEvent } from '@/viewModules/page/store/event'
import { useOnlineResourceAvailable } from '@/viewModules/resource/reactive'
import { tipSearch as search } from '@/viewModules/resource/search/tip'
import { workers } from '@/worker'

const TIP_SEARCH_DELAY = 50

const buildCommandList = (list: AnyListen.Extension.Command[]): SearchInputListItem[] =>
  list.map((item) => ({ title: item.name, desc: item.description, label: item.command, id: item.fullCommand }))

/**
 * Header 搜索框的全部状态与业务逻辑：
 * - 订阅在线资源可用性、命令列表与 worker 就绪状态
 * - 管理受控输入文本、候选列表与防抖检索
 * - 处理命令执行、外部事件（run/focusSearchInput/语言切换）以及页面级的聚焦/点击外部收起
 */
export const useSearch = (onSearchSubmit?: (keyword: string) => void) => {
  const ready = useReady()
  const onlineResourceAvailable = useOnlineResourceAvailable()
  const commands = useCommands()

  const inputRef = useRef<SearchInputType>(null)
  const [text, setText] = useState('')
  const [list, setList] = useState<SearchInputListItem[]>([])
  const currentTextRef = useRef('')
  const isCommandModeRef = useRef(false)
  const submittedRef = useRef(false)
  const onlineResourceAvailableRef = useRef(onlineResourceAvailable)
  const commandsRef = useRef(commands)
  const onSearchSubmitRef = useRef(onSearchSubmit)
  const tipSearchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const commandRequestIdRef = useRef(0)
  const lastCommandsRef = useRef(commands)

  useEffect(() => {
    onlineResourceAvailableRef.current = onlineResourceAvailable
  }, [onlineResourceAvailable])
  useEffect(() => {
    commandsRef.current = commands
  }, [commands])
  useEffect(() => {
    onSearchSubmitRef.current = onSearchSubmit
  }, [onSearchSubmit])

  const getCommandList = useCallback(
    async (command: string) => {
      // 主线程 worker 在应用初始化完成后才可用
      if (!ready) return []
      let cmds = [...commandsRef.current]
      const lastUsedCommands = await getLastUsedCommands()
      if (lastUsedCommands.length) {
        const newCommands: Array<AnyListen.Extension.Command | undefined> = []
        for (let i = cmds.length - 1; i >= 0; i--) {
          const cmd = cmds[i]
          const idx = lastUsedCommands.indexOf(cmd.fullCommand)
          if (idx != -1) {
            cmds.splice(i, 1)
            newCommands[idx] = cmd
          }
        }
        cmds = newCommands.filter((c): c is AnyListen.Extension.Command => c != null).concat(cmds)
      }
      return workers.main.searchCommand(cmds, command)
    },
    [ready]
  )

  const runTipSearch = useCallback(
    async (searchInput: string) => {
      let searchText = searchInput
      if (onlineResourceAvailableRef.current) {
        if (!searchText) {
          setList([])
          return
        }
      } else if (!currentTextRef.current.startsWith('>')) {
        searchText = `> ${searchText}`
        currentTextRef.current = searchText
      }

      if (currentTextRef.current.startsWith('>')) {
        isCommandModeRef.current = true
        const command = currentTextRef.current.slice(1).trim()
        const requestId = ++commandRequestIdRef.current
        const result = await getCommandList(command)
        if (requestId !== commandRequestIdRef.current) return
        if (!currentTextRef.current.startsWith('>') || currentTextRef.current != searchText || submittedRef.current) {
          return
        }
        setList(buildCommandList(result))
        return
      }

      isCommandModeRef.current = false
      const result = await search(searchText)
      if (!currentTextRef.current || currentTextRef.current != searchText || submittedRef.current) return
      setList(result.map((item) => ({ title: item, id: item })))
    },
    [getCommandList]
  )

  const handleTipSearch = useCallback(
    (searchInput: string) => {
      if (tipSearchTimerRef.current) clearTimeout(tipSearchTimerRef.current)
      tipSearchTimerRef.current = setTimeout(() => {
        tipSearchTimerRef.current = null
        if (submittedRef.current) return
        void runTipSearch(searchInput)
      }, TIP_SEARCH_DELAY)
    },
    [runTipSearch]
  )

  const tipSearch = useCallback(
    (searchInput: string) => {
      currentTextRef.current = searchInput
      submittedRef.current = false
      handleTipSearch(searchInput)
    },
    [handleTipSearch]
  )

  const handleInput = useCallback(
    (value: string) => {
      setText(value)
      tipSearch(value.trim())
    },
    [tipSearch]
  )

  const handleSubmit = useCallback((value: string) => {
    if (!onlineResourceAvailableRef.current) return
    submittedRef.current = true
    let searchText = value.trim()
    currentTextRef.current = searchText
    if (searchText && isCommandModeRef.current) {
      searchText = searchText.slice(1).trim()
      setList([])
    }
    if (!searchText) {
      currentTextRef.current = ''
      setText('')
      setList([])
      onSearchSubmitRef.current?.('')
      return
    }
    onSearchSubmitRef.current?.(searchText)
  }, [])

  const isOnlineResourceAvailable = useCallback(() => onlineResourceAvailableRef.current, [])

  const resetCommandList = useCallback(async () => {
    if (isOnlineResourceAvailable()) {
      setList([])
      return
    }
    const requestId = ++commandRequestIdRef.current
    const result = await getCommandList('')
    if (requestId !== commandRequestIdRef.current) return
    if (isOnlineResourceAvailable() || currentTextRef.current) return
    setList(buildCommandList(result))
  }, [getCommandList, isOnlineResourceAvailable])

  const handleListSelect = useCallback(
    (_index: number, id: string) => {
      submittedRef.current = true
      if (isCommandModeRef.current) {
        void executeCommand(id)
        currentTextRef.current = ''
        setText('')
        setList([])
        if (isOnlineResourceAvailable()) {
          void setLastUsedCommand(id)
          return
        }
        // 离线命令模式下空输入对应完整命令列表，选择命令后重置回初始状态，
        // 保证再次聚焦时能展示完整可用命令
        void setLastUsedCommand(id).then(resetCommandList)
        return
      }
      // 与 Svelte 一致：选择搜索候选后同步更新输入框内容
      currentTextRef.current = id
      setText(id)
      onSearchSubmitRef.current?.(id)
    },
    [isOnlineResourceAvailable, resetCommandList]
  )

  useEffect(() => {
    if (!ready) return
    if (onlineResourceAvailable) {
      isCommandModeRef.current = false
      commandRequestIdRef.current += 1
      // 外部可用性变化后清空旧候选，使用微任务避免在 effect 内同步 setState 造成级联渲染
      queueMicrotask(() => {
        setList([])
      })
      return
    }
    isCommandModeRef.current = true
    const command = currentTextRef.current.startsWith('>')
      ? currentTextRef.current.slice(1).trim()
      : currentTextRef.current.trim()
    const requestId = ++commandRequestIdRef.current
    void getCommandList(command).then((result) => {
      if (requestId !== commandRequestIdRef.current) return
      if (onlineResourceAvailableRef.current) return
      setList(buildCommandList(result))
    })
  }, [ready, onlineResourceAvailable, getCommandList])

  // 命令列表更新（语言切换、扩展命令变化等）时，刷新命令模式下的候选列表
  useEffect(() => {
    if (lastCommandsRef.current === commands) return
    lastCommandsRef.current = commands
    if (!ready) return
    const currentText = currentTextRef.current
    if (isOnlineResourceAvailable() && !currentText.startsWith('>')) return
    const command = currentText.startsWith('>') ? currentText.slice(1).trim() : currentText.trim()
    const requestId = ++commandRequestIdRef.current
    void getCommandList(command).then((result) => {
      if (requestId !== commandRequestIdRef.current) return
      if (currentTextRef.current !== currentText) return
      if (isOnlineResourceAvailable() && !currentText.startsWith('>')) return
      setList(buildCommandList(result))
    })
  }, [commands, ready, getCommandList, isOnlineResourceAvailable])

  useEffect(() => {
    const unregisterRun = commandEvent.register('run', async () => {
      inputRef.current?.focus()
      setText('> ')
      tipSearch('>')
    })
    const unregisterFocusSearchInput = commandEvent.register('focusSearchInput', async () => {
      inputRef.current?.focus()
    })
    return () => {
      unregisterRun()
      unregisterFocusSearchInput()
    }
  }, [tipSearch])

  useEffect(() => {
    const unsubscribe = pageEvent.on('searchInputBlur', () => {
      inputRef.current?.blur()
    })
    return () => {
      unsubscribe()
      if (tipSearchTimerRef.current) {
        clearTimeout(tipSearchTimerRef.current)
        tipSearchTimerRef.current = null
      }
    }
  }, [])

  return {
    inputRef,
    text,
    list,
    handleInput,
    handleSubmit,
    handleListSelect,
    onActiveChange: setSearchInputActive,
    onContentRectChange: setSearchInputRect,
  }
}

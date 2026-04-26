'use client'

import { useMemo, useRef, useState, useEffect, useCallback } from 'react'
import MobileCards from './MobileCards'

let JqxGrid = null

export default function ProductGrid() {

  const rowsRef = useRef([])
  const gridRef = useRef(null)
  const timeoutRef = useRef(null)
  const isAddingRow = useRef(false)

  const [rows, setRows] = useState([])
  const [isMobile, setIsMobile] = useState(null)
  const [isClient, setIsClient] = useState(false)
  const groupFieldRef = useRef('AgeGroup')

  // Load jqwidgets only on client
  useEffect(() => {
    const loadJqx = async () => {
      const mod = await import('jqwidgets-scripts/jqwidgets-react-tsx/jqxgrid')
      await import('jqwidgets-scripts/jqwidgets/styles/jqx.base.css')
      JqxGrid = mod.default
      setIsClient(true)
    }
    loadJqx()
  }, [])

  const loadData = async () => {
    const res = await fetch('/api/product')
    const data = await res.json()
    const processed = data.map(item => ({
      ...item,
      AgeGroup: item.Age >= 50 ? "Age 50+" : "Below 50"
    }))
    rowsRef.current = processed
    requestAnimationFrame(() => {
      setRows(processed)
    })
  }

  useEffect(() => {
    loadData()
  }, [])

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768)
    check()
    window.addEventListener("resize", check)
    return () => window.removeEventListener("resize", check)
  }, [])

  const source = useMemo(() => ({
    datatype: 'json',
    localdata: rows,
    datafields: [
      { name: 'id', type: 'number' },
      { name: 'UserName', type: 'string' },
      { name: 'Email', type: 'string' },
      { name: 'Contact', type: 'string' },
      { name: 'DOB', type: 'date' },
      { name: 'Age', type: 'number' },
      { name: 'Location', type: 'string' },
      { name: 'AgeGroup', type: 'string' }
    ],
  }), [rows])

  const dataAdapter = useMemo(() => {
    if (!isClient) return null
    return new jqx.dataAdapter(source)
  }, [source, isClient])

  const cellsrenderer = useMemo(() => {
    return (row, column, value) => {
      const rowData = gridRef.current?.getrowdata(row)
      const age = rowData?.Age
      let color = 'black'
      if (age >= 50) color = 'red'
      else if (column === 'Age') color = 'green'
      return `
        <span style="
          display:flex;
          align-items:center;
          width:100%;
          height:100%;
          padding:4px;
          color:${color};
        ">
          ${value}
        </span>
      `
    }
  }, [])

  const handleCellValueChanged = (event) => {
    clearTimeout(timeoutRef.current)
    timeoutRef.current = setTimeout(async () => {
      const rowIndex = event.args.rowindex
      const rowData = gridRef.current.getrowdata(rowIndex)
      const isNew = rowData.isNew
      await fetch('/api/product', {
        method: isNew ? 'POST' : 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(rowData)
      })
      if (isNew) {
        gridRef.current.setcellvalue(rowIndex, 'isNew', false)
      }
      loadData()
    }, 300)
  }

  const columns = useMemo(() => ([
    { text: 'ID', datafield: 'id', width: 80, editable: false },
    { text: 'User Name', datafield: 'UserName', width: 250, cellsrenderer },
    { text: 'Email', datafield: 'Email', width: 250, cellsrenderer },
    { text: 'Contact', datafield: 'Contact', width: 250, cellsrenderer },
    { text: 'Date of Birth', datafield: 'DOB', width: 180, cellsformat: 'yyyy-MM-dd', columntype: 'datetimeinput' },
    { text: 'Age', datafield: 'Age', width: 120, cellsrenderer },
    { text: 'Location', datafield: 'Location', width: 200, cellsrenderer },
    { text: 'Age Group', datafield: 'AgeGroup', hidden: true },
  ]), [cellsrenderer])

  const applyGrouping = () => {
    if (gridRef.current) {
      gridRef.current.cleargroups()
      if (groupFieldRef.current) {
        gridRef.current.addgroup(groupFieldRef.current)
      }
    }
  }

  const rendertoolbar = useCallback((toolbar) => {
    const container = document.createElement('div')
    container.style.cssText = 'margin: 5px; display: flex; align-items: center; gap: 10px;'
    toolbar[0].appendChild(container)

    const addRowBtn = document.createElement('button')
    addRowBtn.innerText = 'Add New Row'
    addRowBtn.style.cssText = 'padding: 5px 12px; cursor: pointer;background: #6300ed;color: white;border-radius: 5px;'
    addRowBtn.onclick = () => {
      if (isAddingRow.current) return
      isAddingRow.current = true
      const maxId = rowsRef.current.length > 0
        ? Math.max(...rowsRef.current.map(r => r.id))
        : 0
      const newRow = {
        id: maxId + 1,
        UserName: '', Email: '', Contact: '',
        DOB: new Date().toISOString(),
        Age: 0, Location: '',
        AgeGroup: 'Below 50',
        isNew: true
      }
      rowsRef.current = [...rowsRef.current, { id: maxId + 1 }]
      gridRef.current.addrow(null, newRow)
      setTimeout(() => { isAddingRow.current = false }, 500)
    }

    const label = document.createElement('span')
    label.innerText = 'Group By:'
    label.style.cssText = 'margin-left: 15px; font-size: 13px;'

    const select = document.createElement('select')
    select.style.cssText = 'padding: 4px 8px; cursor: pointer; font-size: 13px;'

    const options = [
      { value: '', label: 'None' },
      { value: 'AgeGroup', label: 'Age Group' },
      { value: 'Location', label: 'Location' },
      { value: 'UserName', label: 'User Name' },
    ]

    options.forEach(opt => {
      const el = document.createElement('option')
      el.value = opt.value
      el.innerText = opt.label
      if (opt.value === groupFieldRef.current) el.selected = true
      select.appendChild(el)
    })

    select.onchange = (e) => {
      groupFieldRef.current = e.target.value
      applyGrouping()
    }

    container.appendChild(addRowBtn)
    container.appendChild(label)
    container.appendChild(select)
  }, [])

  // Don't render anything until client is ready
  if (!isClient || isMobile === null) {
    return <div style={{ padding: '20px', textAlign: 'center' }}>Loading...</div>
  }

  return (
    <div style={{ width: '100%' }}>
      {!isMobile ? (
        <JqxGrid
          ref={gridRef}
          width="100%"
          source={dataAdapter}
          columns={columns}
          groupable={true}
          sortable
          pageable
          editable
          autoheight
          theme="material-purple"
          onCellvaluechanged={handleCellValueChanged}
          onBindingComplete={applyGrouping}
          showtoolbar={true}
          rendertoolbar={rendertoolbar}
        />
      ) : (
        <MobileCards rows={rows} />
      )}
    </div>
  )
}
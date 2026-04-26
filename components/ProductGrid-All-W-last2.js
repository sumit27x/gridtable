'use client'

import { useMemo, useRef, useState, useEffect } from 'react'
import JqxGrid from 'jqwidgets-scripts/jqwidgets-react-tsx/jqxgrid'
import 'jqwidgets-scripts/jqwidgets/styles/jqx.base.css'
import MobileCards from './MobileCards'

export default function ProductGrid() {

  const gridRef = useRef(null)
  const timeoutRef = useRef(null)

  const [rows, setRows] = useState([])
  // const [isMobile, setIsMobile] = useState(false)
  const [isMobile, setIsMobile] = useState(null) // 🔥 IMPORTANT CHANGE

  // ✅ FIX 1: LOAD DATA FROM API (IMPORTANT)
  // const loadData = async () => {
  //   const res = await fetch('/api/product')
  //   const data = await res.json()
  //   setRows(data)
  // }

  // const loadData = async () => {
  //   try {
  //     const res = await fetch('/api/product') // ✅ API CALL
  //     if (!res.ok) throw new Error('Failed to fetch data')
  //     const data = await res.json()
  //     setRows(data)
  //   } catch (error) {
  //     console.error('Error loading data:', error)
  //   } finally {
  //     // 🔥 LOAD DATA ONCE, THEN CHECK MOBILE
  //     if (isMobile === null) {          
  //       setIsMobile(window.innerWidth < 768)
  //     }
  //   }     
  // }

  const loadData = async () => {
  const res = await fetch('/api/product')
  const data = await res.json()

  // 🔥 safe state update
  requestAnimationFrame(() => {
    setRows(data)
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
    ],
  }), [rows])

  const dataAdapter = useMemo(() => new jqx.dataAdapter(source), [source])

  
  const cellsrenderer = useMemo(() => {
    return (row, column, value, defaultHtml, columnProps) => {

      const rowData = gridRef.current?.getrowdata(row)
      const age = rowData?.Age

      let color = 'black'

      if (age >= 50) {
        color = 'red'
      }
      else if (column === 'Age') {
        color = 'green'
      }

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

  // =========================
  // SAVE + REFRESH FIX
  // =========================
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

      // 🔥 IMPORTANT FIX
      loadData()

    }, 300)
  }

  const columns = useMemo(() => ([
    {
      text: 'ID',
      datafield: 'id',
      width: 80,
      editable: false
    },
    {
      text: 'User Name',
      datafield: 'UserName',
      width: 250,
      cellsrenderer
    },
    {
      text: 'Email',
      datafield: 'Email',
      width: 250,
      cellsrenderer
    },
    {
      text: 'Contact',
      datafield: 'Contact',
      width: 250,
      cellsrenderer
    },
    {
      text: 'Date of Birth',
      datafield: 'DOB',
      width: 180,
      cellsformat: 'yyyy-MM-dd',
      columntype: 'datetimeinput'
    },
    {
      text: 'Age',
      datafield: 'Age',
      width: 120,
      cellsrenderer
    },
    {
      text: 'Location',
      datafield: 'Location',
      width: 200,
      cellsrenderer
    },
  ]), [cellsrenderer])

  if (isMobile === null) {
  return null // or loader
}


  return (
    <div style={{ width: '100%' }}>

      {!isMobile ? (
        <JqxGrid
          ref={gridRef}
          width="100%"
          source={dataAdapter}
          columns={columns}
          pageable
          sortable
          editable
          autoheight
          theme="material-purple"
          onCellvaluechanged={handleCellValueChanged}
        />
      ) : (
        <MobileCards rows={rows} />
      )}

    </div>
  )
}
import { useState, useEffect } from 'react'
import { analyticsAPI, transactionAPI } from '../services/api'
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts'
import { Download, Calendar, TrendingUp, TrendingDown, FileText } from 'lucide-react'
import { format, subMonths } from 'date-fns'
import toast from 'react-hot-toast'
import { useAuth } from '../contexts/AuthContext'
import { formatCurrency as formatCurrencyUtil } from '../utils/currency'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import html2canvas from 'html2canvas'

const COLORS = ['#3B82F6', '#EF4444', '#10B981', '#F59E0B', '#8B5CF6', '#EC4899', '#06B6D4', '#84CC16']

function Reports() {
  const { user } = useAuth()
  const [reportData, setReportData] = useState({
    categorySpending: [],
    monthlyTrend: [],
    budgetStatus: []
  })
  const [loading, setLoading] = useState(true)
  const [dateRange, setDateRange] = useState({
    startDate: subMonths(new Date(), 6),
    endDate: new Date()
  })

  useEffect(() => {
    fetchReportData()
  }, [dateRange])

  const fetchReportData = async () => {
    try {
      setLoading(true)
      const params = {
        startDate: format(dateRange.startDate, 'yyyy-MM-dd'),
        endDate: format(dateRange.endDate, 'yyyy-MM-dd')
      }
      
      const [categoryRes, trendRes, budgetRes] = await Promise.all([
        analyticsAPI.getCategorySpending(params),
        analyticsAPI.getMonthlyTrend(params),
        analyticsAPI.getBudgetStatus()
      ])
      
      setReportData({
        categorySpending: categoryRes.data,
        monthlyTrend: trendRes.data,
        budgetStatus: budgetRes.data
      })
    } catch (error) {
      toast.error('Failed to load report data')
      console.error('Reports error:', error)
    } finally {
      setLoading(false)
    }
  }

  const formatCurrency = (amount) => {
    const userCountry = user?.country || 'India'
    return formatCurrencyUtil(amount, userCountry)
  }

  const formatCategoryData = (categorySpending) => {
    return categorySpending?.map((item, index) => ({
      name: item[0],
      value: parseFloat(item[1]),
      color: COLORS[index % COLORS.length]
    })) || []
  }

  const formatTrendData = (monthlyTrend) => {
    return monthlyTrend?.map(item => ({
      month: item[0],
      amount: parseFloat(item[1])
    })) || []
  }

  const escapeCsvValue = (value) => {
    if (value === null || value === undefined) return ''
    const stringValue = String(value)
    // If value contains comma, newline, or quotes, wrap in quotes and escape quotes
    if (stringValue.includes(',') || stringValue.includes('\n') || stringValue.includes('"')) {
      return `"${stringValue.replace(/"/g, '""')}"`
    }
    return stringValue
  }

  const exportToCSV = async () => {
    try {
      const params = {
        startDate: format(dateRange.startDate, 'yyyy-MM-dd'),
        endDate: format(dateRange.endDate, 'yyyy-MM-dd')
      }
      
      console.log('Fetching transactions for CSV export with params:', params)
      const res = await transactionAPI.search(params)
      const rows = res.data || []
      
      console.log('Transactions fetched for CSV:', rows.length)

      if (rows.length === 0) {
        toast.error('No transactions found for the selected date range')
        return
      }

      const header = ['Date', 'Time', 'Account Type', 'Type', 'Amount', 'Category', 'Description', 'Created By', 'Email']
      const csvRows = [header.map(escapeCsvValue).join(',')]

      let totalIncome = 0
      let totalExpense = 0

      rows.forEach(t => {
        const createdAt = t.createdAt ? new Date(t.createdAt) : null
        const dateStr = createdAt ? format(createdAt, 'yyyy-MM-dd') : (t.transactionDate || '')
        const timeStr = createdAt ? format(createdAt, 'HH:mm:ss') : ''
        const isExpense = t.type === 'EXPENSE'
        const isIncome = t.type === 'INCOME'
        const amount = Number(t.amount)
        const amountStr = amount.toFixed(2)
        
        // Calculate totals
        if (isIncome) {
          totalIncome += amount
        } else if (isExpense) {
          totalExpense += amount
        }
        
        const row = [
          escapeCsvValue(dateStr),
          escapeCsvValue(timeStr),
          escapeCsvValue(t.accountType || ''),
          escapeCsvValue(isExpense ? 'Expense' : isIncome ? 'Income' : t.type),
          escapeCsvValue(amountStr),
          escapeCsvValue(t.categoryName || ''),
          escapeCsvValue(t.description || ''),
          escapeCsvValue(t.username || 'N/A'),
          escapeCsvValue(t.userEmail || '')
        ]
        csvRows.push(row.join(','))
      })

      // Add empty row
      csvRows.push('')
      
      // Add summary totals
      csvRows.push(['', '', '', 'TOTAL INCOME', totalIncome.toFixed(2), '', '', '', ''].map(escapeCsvValue).join(','))
      csvRows.push(['', '', '', 'TOTAL EXPENSE', totalExpense.toFixed(2), '', '', '', ''].map(escapeCsvValue).join(','))
      csvRows.push(['', '', '', 'NET BALANCE', (totalIncome - totalExpense).toFixed(2), '', '', '', ''].map(escapeCsvValue).join(','))

      const csvContent = csvRows.join('\r\n')
      // Add BOM (Byte Order Mark) for Excel UTF-8 compatibility
      const BOM = '\uFEFF'
      const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' })
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `expense-report-${format(new Date(), 'yyyy-MM-dd')}.csv`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      window.URL.revokeObjectURL(url)
      toast.success(`CSV exported with ${rows.length} transactions`)
    } catch (e) {
      console.error('CSV export error:', e)
      toast.error('Failed to export CSV: ' + (e.message || 'Unknown error'))
    }
  }

  const exportToPDF = async () => {
    try {
      const doc = new jsPDF()
      let yPos = 10
      
      // Add colorful header background with gradient effect
      doc.setFillColor(236, 72, 153) // Pink-500
      doc.rect(0, 0, 210, 40, 'F')
      
      // Add secondary color rectangles for gradient effect
      doc.setFillColor(244, 63, 94) // Rose-500
      doc.rect(50, 0, 160, 40, 'F')
      
      doc.setFillColor(217, 70, 239) // Fuchsia-500
      doc.rect(100, 0, 110, 40, 'F')
      
      // Add decorative corner rectangles
      doc.setFillColor(255, 240, 245) // Light pink
      doc.rect(0, 0, 30, 5, 'F')
      doc.rect(180, 0, 30, 5, 'F')
      doc.rect(0, 35, 30, 5, 'F')
      doc.rect(180, 35, 30, 5, 'F')
      
      // Add title with white text
      yPos = 22
      doc.setFontSize(24)
      doc.setFont(undefined, 'bold')
      doc.setTextColor(255, 255, 255)
      doc.text('EXPENSE REPORT', 105, yPos, { align: 'center' })
      yPos += 8
      
      // Add date range in white
      doc.setFontSize(10)
      doc.setFont(undefined, 'normal')
      doc.setTextColor(255, 255, 255)
      doc.text('Period: ' + format(dateRange.startDate, 'dd MMM yyyy') + ' - ' + format(dateRange.endDate, 'dd MMM yyyy'), 105, yPos, { align: 'center' })
      yPos += 5
      doc.text('Generated: ' + format(new Date(), 'dd MMM yyyy HH:mm'), 105, yPos, { align: 'center' })
      yPos += 20
      
      // Add section header for charts
      doc.setFillColor(252, 231, 243) // Pink-100
      doc.rect(10, yPos, 190, 10, 'F')
      doc.setFontSize(12)
      doc.setFont(undefined, 'bold')
      doc.setTextColor(219, 39, 119) // Pink-600
      doc.text('VISUAL ANALYTICS', 15, yPos + 7)
      yPos += 15
      
      // Capture Category Spending Chart
      const categoryChart = document.getElementById('category-chart')
      if (categoryChart) {
        try {
          const canvas = await html2canvas(categoryChart, { 
            scale: 4,
            backgroundColor: '#ffffff',
            logging: false,
            useCORS: true,
            allowTaint: true,
            imageTimeout: 0,
            removeContainer: true,
            scrollY: -window.scrollY,
            scrollX: -window.scrollX,
            windowWidth: categoryChart.scrollWidth,
            windowHeight: categoryChart.scrollHeight,
            letterRendering: true,
            foreignObjectRendering: false
          })
          const imgData = canvas.toDataURL('image/png', 1.0)
          const imgWidth = 180
          const imgHeight = (canvas.height * imgWidth) / canvas.width
          
          if (yPos + imgHeight > 270) {
            doc.addPage()
            yPos = 20
          }
          
          // Add colorful border around chart
          doc.setDrawColor(236, 72, 153) // Pink-500
          doc.setLineWidth(1)
          doc.rect(14, yPos - 1, imgWidth + 2, imgHeight + 2, 'S')
          
          doc.addImage(imgData, 'PNG', 15, yPos, imgWidth, imgHeight, undefined, 'FAST')
          yPos += imgHeight + 15
        } catch (err) {
          console.error('Error capturing category chart:', err)
        }
      }
      
      // Capture Monthly Trend Chart
      const trendChart = document.getElementById('trend-chart')
      if (trendChart) {
        try {
          const canvas = await html2canvas(trendChart, { 
            scale: 4,
            backgroundColor: '#ffffff',
            logging: false,
            useCORS: true,
            allowTaint: true,
            imageTimeout: 0,
            removeContainer: true,
            scrollY: -window.scrollY,
            scrollX: -window.scrollX,
            windowWidth: trendChart.scrollWidth,
            windowHeight: trendChart.scrollHeight,
            letterRendering: true,
            foreignObjectRendering: false
          })
          const imgData = canvas.toDataURL('image/png', 1.0)
          const imgWidth = 180
          const imgHeight = (canvas.height * imgWidth) / canvas.width
          
          if (yPos + imgHeight > 270) {
            doc.addPage()
            yPos = 20
          }
          
          // Add colorful border around chart
          doc.setDrawColor(244, 63, 94) // Rose-500
          doc.setLineWidth(1)
          doc.rect(14, yPos - 1, imgWidth + 2, imgHeight + 2, 'S')
          
          doc.addImage(imgData, 'PNG', 15, yPos, imgWidth, imgHeight, undefined, 'FAST')
          yPos += imgHeight + 15
        } catch (err) {
          console.error('Error capturing trend chart:', err)
        }
      }
      
      // Capture Budget Status
      const budgetSection = document.getElementById('budget-status')
      if (budgetSection) {
        try {
          const canvas = await html2canvas(budgetSection, { 
            scale: 4,
            backgroundColor: '#ffffff',
            logging: false,
            useCORS: true,
            allowTaint: true,
            imageTimeout: 0,
            removeContainer: true,
            scrollY: -window.scrollY,
            scrollX: -window.scrollX,
            windowWidth: budgetSection.scrollWidth,
            windowHeight: budgetSection.scrollHeight,
            letterRendering: true,
            foreignObjectRendering: false
          })
          const imgData = canvas.toDataURL('image/png', 1.0)
          const imgWidth = 180
          const imgHeight = (canvas.height * imgWidth) / canvas.width
          
          if (yPos + imgHeight > 270) {
            doc.addPage()
            yPos = 20
          }
          
          // Add colorful border around budget
          doc.setDrawColor(217, 70, 239) // Fuchsia-500
          doc.setLineWidth(1)
          doc.rect(14, yPos - 1, imgWidth + 2, imgHeight + 2, 'S')
          
          doc.addImage(imgData, 'PNG', 15, yPos, imgWidth, imgHeight, undefined, 'FAST')
          yPos += imgHeight + 10
        } catch (err) {
          console.error('Error capturing budget section:', err)
        }
      }
      
      // Add new page for transactions with header
      doc.addPage()
      yPos = 10
      
      // Colorful header for transactions page (gradient effect)
      doc.setFillColor(236, 72, 153) // Pink-500
      doc.rect(0, 0, 210, 30, 'F')
      doc.setFillColor(244, 63, 94) // Rose-500
      doc.rect(50, 0, 160, 30, 'F')
      doc.setFillColor(217, 70, 239) // Fuchsia-500
      doc.rect(100, 0, 110, 30, 'F')
      
      yPos = 20
      doc.setFontSize(16)
      doc.setFont(undefined, 'bold')
      doc.setTextColor(255, 255, 255)
      doc.text('TRANSACTION DETAILS', 105, yPos, { align: 'center' })
      yPos += 20
      
      const params = {
        startDate: format(dateRange.startDate, 'yyyy-MM-dd'),
        endDate: format(dateRange.endDate, 'yyyy-MM-dd')
      }
      const res = await transactionAPI.search(params)
      const rows = res.data || []
      
      const tableData = rows.map(t => {
        const createdAt = t.createdAt ? new Date(t.createdAt) : null
        const dateStr = createdAt ? format(createdAt, 'dd MMM yyyy') : (t.transactionDate || '')
        const isExpense = t.type === 'EXPENSE'
        const isIncome = t.type === 'INCOME'
        return [
          dateStr,
          t.accountType || '',
          isExpense ? 'Expense' : isIncome ? 'Income' : t.type,
          Number(t.amount || 0).toFixed(2),
          t.categoryName || '',
          (t.description || '').substring(0, 40)
        ]
      })
      
      autoTable(doc, {
        head: [['Date', 'Account', 'Type', 'Amount', 'Category', 'Description']],
        body: tableData,
        startY: yPos,
        theme: 'grid',
        headStyles: { 
          fillColor: [236, 72, 153], // Pink-500
          textColor: [255, 255, 255],
          fontSize: 11,
          fontStyle: 'bold',
          halign: 'center',
          lineWidth: 0.5,
          lineColor: [219, 39, 119], // Pink-600
          cellPadding: 5
        },
        styles: { 
          fontSize: 10, 
          cellPadding: 5,
          lineWidth: 0.4,
          lineColor: [251, 207, 232], // Pink-200
          textColor: [31, 41, 55], // Gray-800
          minCellHeight: 10
        },
        columnStyles: {
          0: { cellWidth: 28, halign: 'center' },
          1: { cellWidth: 28, halign: 'center' },
          2: { 
            cellWidth: 24, 
            halign: 'center',
            // Color code transaction types
            didParseCell: function(data) {
              if (data.row.index >= 0 && data.column.index === 2) {
                const type = data.cell.raw
                if (type === 'Expense') {
                  data.cell.styles.textColor = [220, 38, 38] // Red-600
                  data.cell.styles.fontStyle = 'bold'
                } else if (type === 'Income') {
                  data.cell.styles.textColor = [22, 163, 74] // Green-600
                  data.cell.styles.fontStyle = 'bold'
                }
              }
            }
          },
          3: { 
            cellWidth: 26, 
            halign: 'right',
            fontStyle: 'bold'
          },
          4: { cellWidth: 32 },
          5: { cellWidth: 52 }
        },
        alternateRowStyles: {
          fillColor: [254, 242, 242] // Rose-50
        },
        margin: { left: 10, right: 10 }
      })
      
      // Add summary box at the bottom
      yPos = doc.lastAutoTable.finalY + 10
      
      if (yPos > 250) {
        doc.addPage()
        yPos = 20
      }
      
      // Calculate totals
      let totalIncome = 0
      let totalExpense = 0
      rows.forEach(t => {
        const amount = Number(t.amount || 0)
        if (t.type === 'INCOME') totalIncome += amount
        else if (t.type === 'EXPENSE') totalExpense += amount
      })
      const netBalance = totalIncome - totalExpense
      
      // Summary box with gradient
      doc.setFillColor(252, 231, 243) // Pink-100
      doc.rect(10, yPos, 190, 40, 'F')
      
      // Add colorful borders
      doc.setDrawColor(236, 72, 153) // Pink-500
      doc.setLineWidth(1.5)
      doc.rect(10, yPos, 190, 40, 'S')
      
      yPos += 12
      doc.setFontSize(13)
      doc.setFont(undefined, 'bold')
      doc.setTextColor(219, 39, 119) // Pink-600
      doc.text('SUMMARY', 15, yPos)
      
      yPos += 10
      doc.setFontSize(11)
      
      // Income in green
      doc.setFont(undefined, 'normal')
      doc.setTextColor(22, 163, 74) // Green-600
      doc.text('Total Income:', 20, yPos)
      doc.setFont(undefined, 'bold')
      doc.setFontSize(12)
      doc.text(formatCurrency(totalIncome), 62, yPos)
      
      // Expense in red
      doc.setFontSize(11)
      doc.setFont(undefined, 'normal')
      doc.setTextColor(220, 38, 38) // Red-600
      doc.text('Total Expense:', 105, yPos)
      doc.setFont(undefined, 'bold')
      doc.setFontSize(12)
      doc.text(formatCurrency(totalExpense), 147, yPos)
      
      yPos += 10
      
      // Net balance
      doc.setFontSize(11)
      doc.setFont(undefined, 'normal')
      doc.setTextColor(31, 41, 55) // Gray-800
      doc.text('Net Balance:', 20, yPos)
      doc.setFont(undefined, 'bold')
      doc.setFontSize(12)
      if (netBalance >= 0) {
        doc.setTextColor(22, 163, 74) // Green
      } else {
        doc.setTextColor(220, 38, 38) // Red
      }
      doc.text(formatCurrency(netBalance), 62, yPos)
      
      // Add footer with color
      const pageCount = doc.internal.getNumberOfPages()
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i)
        doc.setFontSize(9)
        doc.setTextColor(156, 163, 175) // Gray-400
        doc.text(
          'Expense Tracker Report - Page ' + i + ' of ' + pageCount,
          105,
          290,
          { align: 'center' }
        )
      }
      
      doc.save('expense-report-' + format(new Date(), 'yyyy-MM-dd') + '.pdf')
      toast.success('PDF exported successfully!')
    } catch (e) {
      console.error('PDF export error:', e)
      toast.error('Failed to export PDF: ' + (e.message || 'Unknown error'))
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  return (
    <div className="reports-wrapper">
      <div className="reports-background">
        <div className="reports-orb reports-orb-1"></div>
        <div className="reports-orb reports-orb-2"></div>
        <div className="reports-orb reports-orb-3"></div>
      </div>
      
      <div className="space-y-6 relative z-10">
      <div className="flex justify-between items-center">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-pink-600 via-rose-600 to-fuchsia-600 bg-clip-text text-transparent drop-shadow-sm">Reports & Analytics</h1>
        <div className="flex space-x-3">
          <button
            onClick={exportToCSV}
            className="btn-secondary flex items-center bg-gradient-to-r from-pink-100 to-rose-100 hover:from-pink-200 hover:to-rose-200 border-2 border-pink-300 shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300"
          >
            <Download size={20} className="mr-2" />
            Export CSV
          </button>
          <button
            onClick={exportToPDF}
            className="btn-primary flex items-center bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-700 hover:to-rose-700 shadow-lg hover:shadow-pink-500/50 hover:scale-105 transition-all duration-300"
          >
            <FileText size={20} className="mr-2" />
            Export PDF
          </button>
        </div>
      </div>

      {/* Date Range Selector */}
      <div className="card bg-gradient-to-br from-white via-pink-50/30 to-rose-50/30 backdrop-blur-sm border-2 border-pink-300 shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-[1.01]">
        <div className="flex items-center mb-6">
          <div className="p-3 bg-gradient-to-br from-pink-500 to-rose-600 rounded-xl mr-4 shadow-lg">
            <Calendar size={24} className="text-white" />
          </div>
          <h3 className="text-xl font-bold bg-gradient-to-r from-pink-600 to-rose-600 bg-clip-text text-transparent">Report Period</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center">
              <span className="w-2 h-2 bg-pink-500 rounded-full mr-2"></span>
              Start Date
            </label>
            <input
              type="date"
              value={format(dateRange.startDate, 'yyyy-MM-dd')}
              onChange={(e) => setDateRange({ ...dateRange, startDate: new Date(e.target.value) })}
              className="input-field w-full px-4 py-3 border-2 border-pink-200 rounded-xl focus:border-pink-500 focus:ring-4 focus:ring-pink-100 transition-all duration-300 bg-white shadow-sm hover:shadow-md"
            />
          </div>
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center">
              <span className="w-2 h-2 bg-rose-500 rounded-full mr-2"></span>
              End Date
            </label>
            <input
              type="date"
              value={format(dateRange.endDate, 'yyyy-MM-dd')}
              onChange={(e) => setDateRange({ ...dateRange, endDate: new Date(e.target.value) })}
              className="input-field w-full px-4 py-3 border-2 border-rose-200 rounded-xl focus:border-rose-500 focus:ring-4 focus:ring-rose-100 transition-all duration-300 bg-white shadow-sm hover:shadow-md"
            />
          </div>
        </div>
      </div>

      {/* Category Spending Chart */}
      <div id="category-chart" className="card bg-gradient-to-br from-white via-rose-50/20 to-pink-50/20 backdrop-blur-sm border-2 border-rose-300 shadow-2xl hover:shadow-pink-500/20 transition-all duration-300 hover:scale-[1.01]">
        <div className="flex items-center mb-6">
          <div className="p-3 bg-gradient-to-br from-rose-500 to-pink-600 rounded-xl mr-4 shadow-lg">
            <TrendingUp size={24} className="text-white" />
          </div>
          <h3 className="text-2xl font-bold bg-gradient-to-r from-pink-600 via-rose-600 to-fuchsia-600 bg-clip-text text-transparent">Expenses by Category</h3>
        </div>
        {reportData.categorySpending?.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-white rounded-2xl p-6 shadow-lg border border-pink-100">
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={formatCategoryData(reportData.categorySpending)}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {formatCategoryData(reportData.categorySpending).map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => formatCurrency(value)} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            
            <div className="space-y-3">
              <h4 className="font-bold text-lg text-gray-800 mb-4 flex items-center">
                <span className="w-1 h-6 bg-gradient-to-b from-pink-500 to-rose-600 rounded-full mr-3"></span>
                Category Breakdown
              </h4>
              {formatCategoryData(reportData.categorySpending).map((item, index) => (
                <div key={index} className="flex items-center justify-between p-4 bg-gradient-to-r from-pink-50 via-white to-rose-50 rounded-xl border-2 border-pink-200 hover:shadow-lg hover:scale-[1.03] hover:border-pink-400 transition-all duration-300 group">
                  <div className="flex items-center space-x-3">
                    <div
                      className="w-4 h-4 rounded-full shadow-md group-hover:scale-110 transition-transform duration-300"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="text-sm font-semibold text-gray-700 group-hover:text-pink-700 transition-colors">{item.name}</span>
                  </div>
                  <span className="text-sm font-bold text-gray-800 bg-pink-100 px-3 py-1 rounded-lg">{formatCurrency(item.value)}</span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-64 text-gray-400">
            <TrendingDown size={48} className="mb-4 opacity-50" />
            <p className="text-lg font-medium">No expense data available for the selected period</p>
          </div>
        )}
      </div>

      {/* Monthly Trend Chart */}
      <div id="trend-chart" className="card bg-gradient-to-br from-white via-fuchsia-50/20 to-purple-50/20 backdrop-blur-sm border-2 border-fuchsia-300 shadow-2xl hover:shadow-fuchsia-500/20 transition-all duration-300 hover:scale-[1.01]">
        <div className="flex items-center mb-6">
          <div className="p-3 bg-gradient-to-br from-fuchsia-500 to-purple-600 rounded-xl mr-4 shadow-lg">
            <TrendingUp size={24} className="text-white" />
          </div>
          <h3 className="text-2xl font-bold bg-gradient-to-r from-pink-600 via-rose-600 to-fuchsia-600 bg-clip-text text-transparent">Monthly Spending Trend</h3>
        </div>
        {reportData.monthlyTrend?.length > 0 ? (
          <div className="bg-white rounded-2xl p-6 shadow-lg border border-fuchsia-100">
            <ResponsiveContainer width="100%" height={400}>
              <LineChart data={formatTrendData(reportData.monthlyTrend)}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0abfc" opacity={0.3} />
                <XAxis 
                  dataKey="month" 
                  stroke="#9333ea"
                  style={{ fontSize: '12px', fontWeight: '600' }}
                />
                <YAxis 
                  stroke="#9333ea"
                  style={{ fontSize: '12px', fontWeight: '600' }}
                />
                <Tooltip 
                  formatter={(value) => formatCurrency(value)} 
                  contentStyle={{
                    backgroundColor: 'rgba(255, 255, 255, 0.95)',
                    border: '2px solid #d946ef',
                    borderRadius: '12px',
                    boxShadow: '0 4px 6px rgba(217, 70, 239, 0.1)'
                  }}
                />
                <Line 
                  type="monotone" 
                  dataKey="amount" 
                  stroke="url(#colorGradient)" 
                  strokeWidth={4}
                  dot={{ fill: '#d946ef', strokeWidth: 2, r: 6, stroke: '#fff' }}
                  activeDot={{ r: 8, stroke: '#d946ef', strokeWidth: 3 }}
                />
                <defs>
                  <linearGradient id="colorGradient" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#ec4899" />
                    <stop offset="50%" stopColor="#f43f5e" />
                    <stop offset="100%" stopColor="#d946ef" />
                  </linearGradient>
                </defs>
              </LineChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-64 text-gray-400">
            <TrendingDown size={48} className="mb-4 opacity-50" />
            <p className="text-lg font-medium">No trend data available for the selected period</p>
          </div>
        )}
      </div>

      {/* Budget Status */}
      <div id="budget-status" className="card bg-gradient-to-br from-white via-pink-50/20 to-purple-50/20 backdrop-blur-sm border-2 border-pink-300 shadow-2xl hover:shadow-pink-500/20 transition-all duration-300 hover:scale-[1.01]">
        <div className="flex items-center mb-6">
          <div className="p-3 bg-gradient-to-br from-pink-500 to-purple-600 rounded-xl mr-4 shadow-lg">
            <FileText size={24} className="text-white" />
          </div>
          <h3 className="text-2xl font-bold bg-gradient-to-r from-pink-600 via-rose-600 to-fuchsia-600 bg-clip-text text-transparent">Budget Status</h3>
        </div>
        {reportData.budgetStatus?.length > 0 ? (
          <div className="space-y-5">
            {reportData.budgetStatus.map((budget, index) => (
              <div key={index} className="border-2 border-pink-300 rounded-2xl p-6 bg-gradient-to-br from-pink-50/50 via-white to-rose-50/50 hover:shadow-xl hover:scale-[1.02] hover:border-pink-400 transition-all duration-300 backdrop-blur-sm">
                <div className="flex items-center justify-between mb-4">
                  <h4 className="font-bold text-lg text-gray-800 flex items-center">
                    <span className="w-3 h-3 bg-gradient-to-br from-pink-500 to-rose-600 rounded-full mr-3 shadow-md"></span>
                    {budget.budget.category ? budget.budget.category.name : 'Total Budget'}
                  </h4>
                  <div className="flex items-center space-x-2">
                    {budget.isOverBudget && (
                      <span className="flex items-center text-red-600 text-sm font-bold bg-red-50 px-3 py-1 rounded-full border border-red-200">
                        <TrendingUp size={16} className="mr-1" />
                        Over Budget
                      </span>
                    )}
                    {budget.isNearLimit && !budget.isOverBudget && (
                      <span className="flex items-center text-yellow-600 text-sm font-bold bg-yellow-50 px-3 py-1 rounded-full border border-yellow-200">
                        <TrendingUp size={16} className="mr-1" />
                        Near Limit
                      </span>
                    )}
                  </div>
                </div>
                
                <div className="grid grid-cols-3 gap-4 mb-4">
                  <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-4 rounded-xl border border-blue-200 hover:shadow-md transition-all">
                    <span className="text-xs text-blue-600 font-semibold uppercase tracking-wide block mb-1">Budget</span>
                    <span className="text-lg font-bold text-blue-700">{formatCurrency(budget.budget.amount)}</span>
                  </div>
                  <div className="bg-gradient-to-br from-orange-50 to-orange-100 p-4 rounded-xl border border-orange-200 hover:shadow-md transition-all">
                    <span className="text-xs text-orange-600 font-semibold uppercase tracking-wide block mb-1">Spent</span>
                    <span className="text-lg font-bold text-orange-700">{formatCurrency(budget.spent)}</span>
                  </div>
                  <div className={`bg-gradient-to-br p-4 rounded-xl border hover:shadow-md transition-all ${budget.remaining >= 0 ? 'from-green-50 to-green-100 border-green-200' : 'from-red-50 to-red-100 border-red-200'}`}>
                    <span className={`text-xs font-semibold uppercase tracking-wide block mb-1 ${budget.remaining >= 0 ? 'text-green-600' : 'text-red-600'}`}>Remaining</span>
                    <span className={`text-lg font-bold ${budget.remaining >= 0 ? 'text-green-700' : 'text-red-700'}`}>
                      {formatCurrency(budget.remaining)}
                    </span>
                  </div>
                </div>
                
                <div className="w-full bg-gray-200 rounded-full h-4 shadow-inner overflow-hidden">
                  <div
                    className={`h-4 rounded-full transition-all duration-500 shadow-lg relative ${
                      budget.isOverBudget ? 'bg-gradient-to-r from-red-500 via-red-600 to-rose-600' : budget.isNearLimit ? 'bg-gradient-to-r from-yellow-500 via-yellow-600 to-amber-600' : 'bg-gradient-to-r from-green-500 via-green-600 to-emerald-600'
                    }`}
                    style={{ width: `${Math.min(budget.percentage, 100)}%` }}
                  >
                    <div className="absolute inset-0 bg-white/20 animate-pulse"></div>
                  </div>
                </div>
                
                <div className="text-sm text-gray-600 mt-3 font-semibold text-center bg-white/50 py-2 rounded-lg">
                  {budget.percentage.toFixed(1)}% of budget used
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-48 text-gray-400 bg-gradient-to-br from-pink-50/30 to-purple-50/30 rounded-2xl border-2 border-dashed border-pink-200">
            <FileText size={48} className="mb-4 opacity-50" />
            <p className="text-lg font-medium">No budget data available</p>
            <p className="text-sm mt-2">Create budgets to track your spending</p>
          </div>
        )}
      </div>
      </div>
      
      <style>{`
        .reports-wrapper {
          position: relative;
          min-height: 100vh;
          padding-bottom: 2rem;
        }
        
        .reports-background {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: linear-gradient(135deg, #FDF2F8 0%, #FCE7F3 25%, #FDF4FF 50%, #FECDD3 75%, #FBCFE8 100%);
          z-index: -1;
          overflow: hidden;
        }
        
        .reports-orb {
          position: absolute;
          border-radius: 50%;
          filter: blur(70px);
          opacity: 0.4;
          animation: float-reports 28s ease-in-out infinite;
        }
        
        .reports-orb-1 {
          width: 480px;
          height: 480px;
          background: linear-gradient(135deg, #EC4899 0%, #F472B6 100%);
          top: -100px;
          left: -100px;
          animation-delay: 0s;
        }
        
        .reports-orb-2 {
          width: 440px;
          height: 440px;
          background: linear-gradient(135deg, #F43F5E 0%, #FB7185 100%);
          top: 40%;
          right: -120px;
          animation-delay: -8s;
        }
        
        .reports-orb-3 {
          width: 400px;
          height: 400px;
          background: linear-gradient(135deg, #D946EF 0%, #E879F9 100%);
          bottom: -100px;
          left: 30%;
          animation-delay: -16s;
        }
        
        @keyframes float-reports {
          0%, 100% {
            transform: translate(0, 0) scale(1) rotate(0deg);
          }
          33% {
            transform: translate(50px, -80px) scale(1.1) rotate(120deg);
          }
          66% {
            transform: translate(-60px, 60px) scale(0.95) rotate(240deg);
          }
        }
        
        .reports-wrapper .card {
          animation: fadeInUp 0.5s ease-out;
        }
        
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  )
}

export default Reports




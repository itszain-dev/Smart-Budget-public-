const { Report, Transaction, Category } = require('../models');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { getDateRangeForReportType, formatCurrency } = require('../utils/helpers');
const PDFDocument = require('pdfkit');
const ExcelJS = require('exceljs');
const { ChartJSNodeCanvas } = require('chartjs-node-canvas');
const fs = require('fs');
const path = require('path');

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, '../../uploads/reports');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Chart configuration
const chartJSNodeCanvas = new ChartJSNodeCanvas({
  width: 800,
  height: 400,
  backgroundColour: 'white'
});

// Helper function to generate chart image
const generateChartImage = async (chartConfig) => {
  try {
    const imageBuffer = await chartJSNodeCanvas.renderToBuffer(chartConfig);
    return imageBuffer;
  } catch (error) {
    console.error('Chart generation error:', error);
    return null;
  }
};

// Helper to generate Excel with charts
const generateExcel = async (userId, periodStart, periodEnd, reportType) => {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'Smart Budget System';
  workbook.created = new Date();

  // Get data
  const transactions = await Transaction.find({
    userId,
    timestamp: { $gte: periodStart, $lte: periodEnd }
  })
    .populate('categoryId', 'name type')
    .sort({ timestamp: -1 });

  const income = transactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const expense = transactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const balance = income - expense;

  // Group by category
  const categoryTotals = {};
  transactions
    .filter(t => t.type === 'expense')
    .forEach(t => {
      const catName = t.categoryId?.name || 'Unknown';
      if (!categoryTotals[catName]) {
        categoryTotals[catName] = 0;
      }
      categoryTotals[catName] += t.amount;
    });

  // Sort categories by amount
  const sortedCategories = Object.entries(categoryTotals)
    .sort((a, b) => b[1] - a[1]);

  // Create Summary Sheet
  const summarySheet = workbook.addWorksheet('Summary', {
    properties: { tabColor: { argb: 'FF3B82F6' } }
  });

  // Add title
  summarySheet.mergeCells('A1:E1');
  summarySheet.getCell('A1').value = 'Smart Budget System - Financial Report';
  summarySheet.getCell('A1').font = { size: 18, bold: true, color: { argb: 'FF1F2937' } };
  summarySheet.getCell('A1').alignment = { horizontal: 'center', vertical: 'middle' };
  summarySheet.getRow(1).height = 30;

  // Add period info
  summarySheet.mergeCells('A2:E2');
  summarySheet.getCell('A2').value = `Period: ${periodStart.toLocaleDateString()} - ${periodEnd.toLocaleDateString()}`;
  summarySheet.getCell('A2').font = { size: 12, color: { argb: 'FF6B7280' } };
  summarySheet.getCell('A2').alignment = { horizontal: 'center' };
  summarySheet.getRow(2).height = 20;

  // Add summary data
  summarySheet.addRow([]);
  summarySheet.addRow(['Financial Summary']);
  summarySheet.getCell('A4').font = { size: 14, bold: true };

  const summaryData = [
    ['Total Income', income],
    ['Total Expense', expense],
    ['Net Balance', balance]
  ];

  summaryData.forEach((row, index) => {
    const rowNum = 5 + index;
    summarySheet.getRow(rowNum).values = [row[0], '', '', '', row[1]];
    summarySheet.getCell(`A${rowNum}`).font = { bold: true };
    summarySheet.getCell(`E${rowNum}`).numFmt = '"PKR "#,##0.00';

    // Color coding
    if (row[0] === 'Total Income') {
      summarySheet.getCell(`E${rowNum}`).font = { color: { argb: 'FF10B981' }, bold: true };
    } else if (row[0] === 'Total Expense') {
      summarySheet.getCell(`E${rowNum}`).font = { color: { argb: 'FFEF4444' }, bold: true };
    } else {
      summarySheet.getCell(`E${rowNum}`).font = {
        color: { argb: balance >= 0 ? 'FF10B981' : 'FFEF4444' },
        bold: true
      };
    }
  });

  // Add Category Breakdown
  summarySheet.addRow([]);
  summarySheet.addRow(['Category Breakdown']);
  summarySheet.getCell('A9').font = { size: 14, bold: true };

  // Headers for category table
  summarySheet.addRow(['Category', 'Amount', 'Percentage']);
  const headerRow = summarySheet.getRow(10);
  headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' } };
  headerRow.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FF3B82F6' }
  };

  // Add category data
  sortedCategories.slice(0, 10).forEach(([category, amount], index) => {
    const percentage = expense > 0 ? (amount / expense) * 100 : 0;
    const row = summarySheet.addRow([category, amount, percentage / 100]);
    row.getCell(2).numFmt = '"PKR "//##0.00';
    row.getCell(3).numFmt = '0.0%';
  });

  // Set column widths for Summary
  summarySheet.getColumn(1).width = 25;
  summarySheet.getColumn(2).width = 15;
  summarySheet.getColumn(3).width = 15;
  summarySheet.getColumn(5).width = 20;

  // Create Category Breakdown Sheet
  const catSheet = workbook.addWorksheet('Categories', {
    properties: { tabColor: { argb: 'FFF59E0B' } }
  });

  // Add headers
  catSheet.columns = [
    { header: 'Category', key: 'category', width: 25 },
    { header: 'Amount', key: 'amount', width: 20 },
    { header: 'Percentage', key: 'percentage', width: 15 }
  ];

  // Style header row
  const catHeaderRow = catSheet.getRow(1);
  catHeaderRow.font = { bold: true, color: { argb: 'FFFFFFFF' } };
  catHeaderRow.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FF3B82F6' } // Blue
  };

  // Add category data
  sortedCategories.forEach(([category, amount]) => {
    const percentage = expense > 0 ? (amount / expense) : 0;
    const row = catSheet.addRow({
      category: category,
      amount: amount,
      percentage: percentage
    });

    row.getCell(2).numFmt = '"PKR "#,##0.00';
    row.getCell(3).numFmt = '0.0%';
  });


  // Create Transactions Sheet
  const transSheet = workbook.addWorksheet('Transactions', {
    properties: { tabColor: { argb: 'FF10B981' } }
  });

  // Add headers
  transSheet.columns = [
    { header: 'Date', key: 'date', width: 15 },
    { header: 'Type', key: 'type', width: 12 },
    { header: 'Category', key: 'category', width: 20 },
    { header: 'Description', key: 'description', width: 30 },
    { header: 'Amount', key: 'amount', width: 15 }
  ];

  // Style header row
  const transHeaderRow = transSheet.getRow(1);
  transHeaderRow.font = { bold: true, color: { argb: 'FFFFFFFF' } };
  transHeaderRow.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FF10B981' }
  };

  // Add transaction data
  transactions.forEach(tx => {
    const row = transSheet.addRow({
      date: new Date(tx.timestamp),
      type: tx.type.charAt(0).toUpperCase() + tx.type.slice(1),
      category: tx.categoryId?.name || 'Unknown',
      description: tx.description || '',
      amount: tx.amount
    });

    row.getCell(1).numFmt = 'dd/mm/yyyy';
    row.getCell(5).numFmt = '"PKR "#,##0.00';

    // Color code amounts
    if (tx.type === 'income') {
      row.getCell(5).font = { color: { argb: 'FF10B981' } };
    } else {
      row.getCell(5).font = { color: { argb: 'FFEF4444' } };
    }
  });

  // Add filters
  transSheet.autoFilter = {
    from: 'A1',
    to: 'E1'
  };

  // Generate chart images
  const barChartBuffer = await generateChartImage({
    type: 'bar',
    data: {
      labels: ['Income', 'Expense'],
      datasets: [{
        label: 'Amount',
        data: [income, expense],
        backgroundColor: ['rgba(16, 185, 129, 0.7)', 'rgba(239, 68, 68, 0.7)'],
        borderColor: ['rgb(16, 185, 129)', 'rgb(239, 68, 68)'],
        borderWidth: 2
      }]
    },
    options: {
      responsive: false,
      plugins: {
        title: {
          display: true,
          text: 'Income vs Expense',
          font: { size: 16, weight: 'bold' }
        },
        legend: { display: false }
      },
      scales: {
        y: {
          beginAtZero: true,
          ticks: {
            callback: function (value) {
              return 'PKR ' + value.toLocaleString();
            }
          }
        }
      }
    }
  });

  if (barChartBuffer && sortedCategories.length > 0) {
    const pieChartBuffer = await generateChartImage({
      type: 'pie',
      data: {
        labels: sortedCategories.slice(0, 8).map(([cat]) => cat),
        datasets: [{
          data: sortedCategories.slice(0, 8).map(([, amt]) => amt),
          backgroundColor: [
            '#EF4444', '#F59E0B', '#10B981', '#3B82F6',
            '#8B5CF6', '#EC4899', '#14B8A6', '#F97316'
          ],
          borderWidth: 2,
          borderColor: '#FFFFFF'
        }]
      },
      options: {
        responsive: false,
        plugins: {
          title: {
            display: true,
            text: 'Spending by Category',
            font: { size: 16, weight: 'bold' }
          },
          legend: {
            position: 'right',
            labels: { boxWidth: 15, padding: 10 }
          }
        }
      }
    });

    // Add charts to Summary sheet
    if (barChartBuffer) {
      const barChartId = workbook.addImage({
        buffer: barChartBuffer,
        extension: 'png',
      });

      summarySheet.addImage(barChartId, {
        tl: { col: 6, row: 3 },
        ext: { width: 400, height: 200 }
      });
    }

    if (pieChartBuffer) {
      const pieChartId = workbook.addImage({
        buffer: pieChartBuffer,
        extension: 'png',
      });

      summarySheet.addImage(pieChartId, {
        tl: { col: 6, row: 13 },
        ext: { width: 400, height: 200 }
      });
    }
  }

  return workbook;
};

// Helper to generate PDF with charts
const generatePDF = async (userId, periodStart, periodEnd, reportType, filePath) => {
  return new Promise(async (resolve, reject) => {
    try {
      const doc = new PDFDocument({
        margin: 50,
        size: 'A4',
        info: {
          Title: 'Smart Budget System - Financial Report',
          Author: 'Smart Budget System',
          Subject: `${reportType.charAt(0).toUpperCase() + reportType.slice(1)} Report`,
          CreationDate: new Date()
        }
      });
      const stream = fs.createWriteStream(filePath);

      doc.pipe(stream);

      // Get summary data
      const transactions = await Transaction.find({
        userId,
        timestamp: { $gte: periodStart, $lte: periodEnd }
      }).populate('categoryId', 'name');

      const income = transactions
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + t.amount, 0);

      const expense = transactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0);

      const balance = income - expense;

      // Group by category
      const categoryTotals = {};
      transactions
        .filter(t => t.type === 'expense')
        .forEach(t => {
          const catName = t.categoryId?.name || 'Unknown';
          if (!categoryTotals[catName]) {
            categoryTotals[catName] = 0;
          }
          categoryTotals[catName] += t.amount;
        });

      const sortedCategories = Object.entries(categoryTotals)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10);

      // === PAGE 1: COVER & SUMMARY ===

      // Header with border
      doc.rect(50, 50, 495, 80).fillAndStroke('#3B82F6', '#2563EB');
      doc.fontSize(26).fillColor('#FFFFFF').text('Smart Budget System', 60, 70, { align: 'center' });
      doc.fontSize(18).text('Financial Report', 60, 105, { align: 'center' });

      doc.moveDown(3);

      // Report info box
      doc.rect(50, 160, 495, 60).fillAndStroke('#F3F4F6', '#E5E7EB');
      doc.fillColor('#374151').fontSize(12);
      doc.text(`Report Type: ${reportType.charAt(0).toUpperCase() + reportType.slice(1)}`, 70, 175);
      doc.text(`Period: ${periodStart.toLocaleDateString('en-PK')} - ${periodEnd.toLocaleDateString('en-PK')}`, 70, 195);

      doc.moveDown(2);

      // Summary Section
      doc.fontSize(16).fillColor('#1F2937').text('Financial Summary', 50, 250, { underline: true });
      doc.moveDown(1);

      // Summary boxes
      const boxY = 280;
      const boxWidth = 155;
      const boxHeight = 80;
      const boxSpacing = 15;

      // Income Box
      doc.rect(50, boxY, boxWidth, boxHeight).fillAndStroke('#ECFDF5', '#10B981');
      doc.fillColor('#065F46').fontSize(11).text('Total Income', 60, boxY + 15);
      doc.fontSize(20).fillColor('#10B981').text(formatCurrency(income), 60, boxY + 40);

      // Expense Box
      doc.rect(50 + boxWidth + boxSpacing, boxY, boxWidth, boxHeight).fillAndStroke('#FEF2F2', '#EF4444');
      doc.fillColor('#991B1B').fontSize(11).text('Total Expense', 60 + boxWidth + boxSpacing, boxY + 15);
      doc.fontSize(20).fillColor('#EF4444').text(formatCurrency(expense), 60 + boxWidth + boxSpacing, boxY + 40);

      // Balance Box
      const balanceColor = balance >= 0 ? '#10B981' : '#EF4444';
      const balanceBg = balance >= 0 ? '#ECFDF5' : '#FEF2F2';
      doc.rect(50 + (boxWidth + boxSpacing) * 2, boxY, boxWidth, boxHeight).fillAndStroke(balanceBg, balanceColor);
      doc.fillColor(balance >= 0 ? '#065F46' : '#991B1B').fontSize(11).text('Net Balance', 60 + (boxWidth + boxSpacing) * 2, boxY + 15);
      doc.fontSize(20).fillColor(balanceColor).text(formatCurrency(balance), 60 + (boxWidth + boxSpacing) * 2, boxY + 40);

      doc.moveDown(7);

      // Generate and add Income vs Expense chart
      try {
        const barChartBuffer = await generateChartImage({
          type: 'bar',
          data: {
            labels: ['Income', 'Expense'],
            datasets: [{
              label: 'Amount (PKR)',
              data: [income, expense],
              backgroundColor: ['rgba(16, 185, 129, 0.7)', 'rgba(239, 68, 68, 0.7)'],
              borderColor: ['rgb(16, 185, 129)', 'rgb(239, 68, 68)'],
              borderWidth: 2
            }]
          },
          options: {
            responsive: false,
            plugins: {
              title: {
                display: true,
                text: 'Income vs Expense Comparison',
                font: { size: 16, weight: 'bold' }
              },
              legend: { display: false }
            },
            scales: {
              y: {
                beginAtZero: true,
                ticks: {
                  callback: function (value) {
                    return 'PKR ' + value.toLocaleString();
                  }
                }
              }
            }
          }
        });

        if (barChartBuffer) {
          doc.image(barChartBuffer, 95, 400, { width: 400, height: 200 });
        }
      } catch (chartError) {
        console.error('Bar chart generation error:', chartError);
      }

      // === PAGE 2: CATEGORY BREAKDOWN ===
      doc.addPage();

      doc.fontSize(18).fillColor('#1F2937').text('Category Breakdown', 50, 50, { underline: true });
      doc.moveDown(1.5);

      if (sortedCategories.length > 0) {
        // Category table header
        const tableTop = 100;
        doc.rect(50, tableTop, 495, 30).fillAndStroke('#3B82F6', '#2563EB');
        doc.fillColor('#FFFFFF').fontSize(12).font('Helvetica-Bold');
        doc.text('Category', 60, tableTop + 10, { width: 200 });
        doc.text('Amount', 270, tableTop + 10, { width: 100 });
        doc.text('Percentage', 380, tableTop + 10, { width: 100 });

        // Category rows
        doc.font('Helvetica');
        let currentY = tableTop + 30;
        sortedCategories.forEach(([category, amount], index) => {
          const percentage = expense > 0 ? ((amount / expense) * 100).toFixed(1) : 0;
          const rowColor = index % 2 === 0 ? '#F9FAFB' : '#FFFFFF';

          doc.rect(50, currentY, 495, 25).fillAndStroke(rowColor, '#E5E7EB');
          doc.fillColor('#374151').fontSize(11);
          doc.text(category, 60, currentY + 7, { width: 200 });
          doc.text(formatCurrency(amount), 270, currentY + 7, { width: 100 });
          doc.text(`${percentage}%`, 380, currentY + 7, { width: 100 });

          currentY += 25;
        });

        // Add pie chart
        try {
          const pieChartBuffer = await generateChartImage({
            type: 'pie',
            data: {
              labels: sortedCategories.slice(0, 8).map(([cat]) => cat),
              datasets: [{
                data: sortedCategories.slice(0, 8).map(([, amt]) => amt),
                backgroundColor: [
                  '#EF4444', '#F59E0B', '#10B981', '#3B82F6',
                  '#8B5CF6', '#EC4899', '#14B8A6', '#F97316'
                ],
                borderWidth: 2,
                borderColor: '#FFFFFF'
              }]
            },
            options: {
              responsive: false,
              plugins: {
                title: {
                  display: true,
                  text: 'Spending Distribution',
                  font: { size: 16, weight: 'bold' }
                },
                legend: {
                  position: 'right',
                  labels: { boxWidth: 12, padding: 8, font: { size: 10 } }
                }
              }
            }
          });

          if (pieChartBuffer) {
            doc.image(pieChartBuffer, 95, currentY + 20, { width: 400, height: 200 });
          }
        } catch (chartError) {
          console.error('Pie chart generation error:', chartError);
        }
      } else {
        doc.fillColor('#6B7280').fontSize(12);
        doc.text('No expense categories found in this period.', 50, 150);
      }

      // === PAGE 3: TRANSACTIONS ===
      doc.addPage();

      doc.fontSize(18).fillColor('#1F2937').text('Transaction History', 50, 50, { underline: true });
      doc.moveDown(1);

      if (transactions.length > 0) {
        // Transaction table header
        const transTableTop = 90;
        doc.rect(50, transTableTop, 495, 25).fillAndStroke('#10B981', '#059669');
        doc.fillColor('#FFFFFF').fontSize(10).font('Helvetica-Bold');
        doc.text('Date', 60, transTableTop + 7, { width: 70 });
        doc.text('Category', 140, transTableTop + 7, { width: 100 });
        doc.text('Description', 250, transTableTop + 7, { width: 150 });
        doc.text('Amount', 410, transTableTop + 7, { width: 120, align: 'right' });

        // Transaction rows
        doc.font('Helvetica');
        let transY = transTableTop + 25;

        // Helper function to draw transaction table header
        const drawTransHeader = (y) => {
          doc.rect(50, y, 495, 25).fillAndStroke('#10B981', '#059669');
          doc.fillColor('#FFFFFF').fontSize(10).font('Helvetica-Bold');
          doc.text('Date', 60, y + 7, { width: 70 });
          doc.text('Category', 140, y + 7, { width: 100 });
          doc.text('Description', 250, y + 7, { width: 150 });
          doc.text('Amount', 410, y + 7, { width: 120, align: 'right' });
          return y + 25;
        };

        transactions.forEach((tx, index) => {
          // Check if we need a new page
          if (transY > 720) {
            doc.addPage();
            transY = 50;
            // Draw header on new page
            transY = drawTransHeader(transY);
          }

          const rowColor = index % 2 === 0 ? '#F9FAFB' : '#FFFFFF';
          doc.rect(50, transY, 495, 22).fillAndStroke(rowColor, '#E5E7EB');

          doc.fillColor('#374151').fontSize(9);
          doc.text(new Date(tx.timestamp).toLocaleDateString('en-PK'), 60, transY + 6, { width: 70 });
          doc.text(tx.categoryId?.name || 'Unknown', 140, transY + 6, { width: 100 });
          // Truncate long descriptions
          let desc = tx.description || '-';
          if (desc.length > 35) desc = desc.substring(0, 32) + '...';
          doc.text(desc, 250, transY + 6, { width: 150 });

          const amountColor = tx.type === 'income' ? '#10B981' : '#EF4444';
          const amountText = `${tx.type === 'income' ? '+' : '-'}${formatCurrency(tx.amount)}`;
          doc.fillColor(amountColor);
          doc.text(amountText, 410, transY + 6, { width: 120, align: 'right' });

          transY += 22;
        });

      } else {
        doc.fillColor('#6B7280').fontSize(12);
        doc.text('No transactions found in this period.', 50, 130);
      }

      // Add page numbers
      const range = doc.bufferedPageRange();
      for (let i = range.start; i < range.start + range.count; i++) {
        doc.switchToPage(i);
        doc.fontSize(8).fillColor('#9CA3AF');
        doc.text(
          `Page ${i + 1} of ${range.count}`,
          50,
          750,
          { align: 'right' }
        );
      }

      // Footer on last page
      doc.fontSize(8).fillColor('#9CA3AF').text(
        `Generated on ${new Date().toLocaleString('en-PK')} | Smart Budget System`,
        50,
        750,
        { align: 'center' }
      );

      doc.end();

      stream.on('finish', () => {
        resolve(filePath);
      });

      stream.on('error', reject);

    } catch (error) {
      reject(error);
    }
  });
};

// @desc    Generate new report
// @route   POST /api/reports/generate
// @access  Private
const generateReport = asyncHandler(async (req, res, next) => {
  const { type, format, startDate, endDate } = req.body;

  let periodStart, periodEnd;

  // If custom dates provided, use them
  if (startDate && endDate) {
    periodStart = new Date(startDate);
    periodStart.setHours(0, 0, 0, 0);
    periodEnd = new Date(endDate);
    periodEnd.setHours(23, 59, 59, 999);
  } else {
    // Use preset date range based on type
    const dateRange = getDateRangeForReportType(type);
    periodStart = dateRange.periodStart;
    periodEnd = dateRange.periodEnd;
  }

  const fileName = `${type}-report-${Date.now()}.${format}`;
  const filePath = path.join(uploadsDir, fileName);

  // Create report record with pending status
  const report = await Report.create({
    userId: req.user._id,
    type,
    periodStart,
    periodEnd,
    format,
    fileName,
    filePath,
    status: 'pending'
  });

  // Generate report asynchronously (but wait for it in this case for immediate feedback)
  try {
    if (format === 'xlsx' || format === 'excel') {
      const workbook = await generateExcel(req.user._id, periodStart, periodEnd, type);
      await workbook.xlsx.writeFile(filePath);
    } else if (format === 'pdf') {
      await generatePDF(req.user._id, periodStart, periodEnd, type, filePath);
    } else {
      throw new Error('Unsupported format. Use pdf or xlsx');
    }

    // Verify file was created
    if (!fs.existsSync(filePath)) {
      throw new Error('Report file was not created');
    }

    console.log('Report generated successfully:', {
      fileName,
      filePath,
      fileSize: fs.statSync(filePath).size
    });

    // Update report status to ready
    report.status = 'ready';
    await report.save();

  } catch (error) {
    console.error('Report generation error:', error);
    report.status = 'failed';
    report.errorMessage = error.message || 'Failed to generate report';
    await report.save();
    return next(new AppError('Report generation failed: ' + error.message, 500));
  }

  res.status(201).json({
    success: true,
    data: report
  });
});

// @desc    Get all reports for user
// @route   GET /api/reports
// @access  Private
const getReports = asyncHandler(async (req, res, next) => {
  const reports = await Report.find({ userId: req.user._id })
    .sort({ createdAt: -1 })
    .limit(50); // Limit to last 50 reports

  res.status(200).json({
    success: true,
    count: reports.length,
    data: reports
  });
});

// @desc    Download report
// @route   GET /api/reports/:id/download
// @access  Private
const downloadReport = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  const report = await Report.findOne({ _id: id, userId: req.user._id });

  if (!report) {
    return next(new AppError('Report not found', 404));
  }

  if (report.status !== 'ready') {
    return next(new AppError('Report is not ready for download', 400));
  }

  console.log('Attempting to download report:', {
    fileName: report.fileName,
    filePath: report.filePath,
    exists: fs.existsSync(report.filePath)
  });

  if (!fs.existsSync(report.filePath)) {
    console.error('Report file not found at path:', report.filePath);

    // Try to find the file in the uploads directory
    // Look for files created around the same time as the report
    try {
      const files = fs.readdirSync(uploadsDir);
      const reportDate = new Date(report.createdAt).getTime();

      // Find files with similar timestamp (within 5 seconds)
      let matchedFile = null;
      for (const file of files) {
        const normalizedFormat = report.format === 'excel' ? 'xlsx' : report.format;
        if (file.endsWith(`.${normalizedFormat}`)) {
          const match = file.match(/(\d{13})/); // Extract 13-digit timestamp
          if (match) {
            const fileTimestamp = parseInt(match[1]);
            if (Math.abs(fileTimestamp - reportDate) < 5000) { // Within 5 seconds
              matchedFile = file;
              break;
            }
          }
        }
      }

      if (matchedFile) {
        console.log('Found matching file:', matchedFile);
        const actualPath = path.join(uploadsDir, matchedFile);

        // Update the report with correct path
        report.filePath = actualPath;
        report.fileName = matchedFile;
        await report.save();

        console.log('Updated report with correct path');
      } else {
        console.log('No matching file found. Available files:', files);
        return next(new AppError('Report file not found', 404));
      }
    } catch (err) {
      console.error('Error searching for file:', err);
      return next(new AppError('Report file not found', 404));
    }
  }

  // Set appropriate headers
  let contentType = 'application/pdf';
  if (report.format === 'xlsx' || report.format === 'excel') {
    contentType = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
  } else if (report.format === 'csv') {
    contentType = 'text/csv';
  }

  res.setHeader('Content-Type', contentType);
  res.setHeader('Content-Disposition', `attachment; filename="${report.fileName}"`);
  res.setHeader('Content-Length', fs.statSync(report.filePath).size);

  // Stream the file
  const fileStream = fs.createReadStream(report.filePath);

  fileStream.on('error', (error) => {
    console.error('File stream error:', error);
    if (!res.headersSent) {
      return next(new AppError('Error reading report file', 500));
    }
  });

  fileStream.on('end', () => {
    console.log('File download completed successfully');
  });

  fileStream.pipe(res);
});

// @desc    Delete report
// @route   DELETE /api/reports/:id
// @access  Private
const deleteReport = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  const report = await Report.findOne({ _id: id, userId: req.user._id });

  if (!report) {
    return next(new AppError('Report not found', 404));
  }

  // Delete file if exists
  if (fs.existsSync(report.filePath)) {
    fs.unlinkSync(report.filePath);
  }

  await Report.findByIdAndDelete(id);

  res.status(200).json({
    success: true,
    message: 'Report deleted successfully'
  });
});

module.exports = {
  generateReport,
  getReports,
  downloadReport,
  deleteReport
};

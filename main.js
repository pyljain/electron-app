const { app, BrowserWindow, globalShortcut, ipcMain } = require('electron/main')

let mainWindow = null

const createWindow = () => {
  mainWindow = new BrowserWindow({
    width: 800,
    height: 200,
    frame: false,
    resizable: false,
    transparent: true,
    backgroundColor: '#00000000',
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false
    }
  })

  mainWindow.loadFile('index.html')

  // Make window visible on all workspaces (macOS)
  mainWindow.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true })

  // Hide window initially
  mainWindow.hide()
}

const positionWindow = () => {
  const { screen } = require('electron')
  const primaryDisplay = screen.getPrimaryDisplay()
  const { width, height } = primaryDisplay.workAreaSize

  const windowBounds = mainWindow.getBounds()
  const x = Math.floor((width - windowBounds.width) / 2)
  const y = Math.floor(height - windowBounds.height - (height * 0.005))

  mainWindow.setPosition(x, y)
}

const toggleWindow = () => {
  if (mainWindow.isVisible()) {
    mainWindow.hide()
  } else {
    positionWindow()
    mainWindow.show()
    mainWindow.focus()
  }
}

app.whenReady().then(() => {
  createWindow()

  // Register global shortcut for Option+Space (Alt+Space) to toggle window
  const ret = globalShortcut.register('Alt+Space', () => {
    toggleWindow()
  })

  if (!ret) {
    console.log('Registration failed for Alt+Space')
  }

  // Check if shortcut is registered
  console.log('Alt+Space registered:', globalShortcut.isRegistered('Alt+Space'))

  // Register Escape key to hide window (when window is focused)
  mainWindow.webContents.on('before-input-event', (_event, input) => {
    if (input.key === 'Escape' && mainWindow.isVisible()) {
      mainWindow.hide()
    }
  })

  // Handle hide-window message from renderer
  ipcMain.on('hide-window', () => {
    if (mainWindow) {
      mainWindow.hide()
    }
  })

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow()
    }
  })
})

app.on('will-quit', () => {
  // Unregister all shortcuts
  globalShortcut.unregisterAll()
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})
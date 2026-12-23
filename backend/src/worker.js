import 'dotenv/config'
import { runAlertMonitor, startAlertMonitoring } from './alertJobs.js'

/* global process */
const intervalMinutes = Number(process.env.ALERT_CHECK_INTERVAL_MINUTES || 30)

console.log('NOVAINTEL alert worker starting.')
runAlertMonitor()
  .then((summary) => console.log(`Initial alert check completed: ${summary.alertsCreated} new alert(s).`))
  .catch((error) => console.error('Initial alert check failed:', error))

startAlertMonitoring(intervalMinutes)

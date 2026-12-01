import { env, requireEnv } from './src/config/env.js'
import { connectDB } from './src/config/db.js'
import app from './src/app.js'
requireEnv('MONGODB_URI', 'JWT_SECRET')
await connectDB()
app.listen(env.PORT, () => console.log(`API running on http://localhost:${env.PORT}`))

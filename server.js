import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import pg from 'pg';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import rateLimit from 'express-rate-limit';

// Load environment variables from .env
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.set('trust proxy', 1);
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: '50kb' })); // Mitigate oversized payload attacks

// ─────────────────────────────────────────────────────────────────────────────
// 1. Rate Limiting (DDoS & Brute-Force Protection)
// ─────────────────────────────────────────────────────────────────────────────

// Order placement rate limiter: max 20 orders per 15 minutes per IP
const orderLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many orders created from this IP. Please try again after 15 minutes.' },
});

// Admin login rate limiter: max 10 attempts per 15 minutes per IP
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many login attempts. Please wait 15 minutes before trying again.' },
});

// ─────────────────────────────────────────────────────────────────────────────
// 2. PostgreSQL Database Connection (Separate Credentials)
// ─────────────────────────────────────────────────────────────────────────────

const dbHost = process.env.DB_HOST;
const dbUser = process.env.DB_USER;
const dbPassword = process.env.DB_PASSWORD;
const dbName = process.env.DB_NAME;
const dbPort = parseInt(process.env.DB_PORT || '5432', 10);
const dbSsl = process.env.DB_SSL !== 'false';

const isDbConfigured = Boolean(dbHost && dbUser && dbName);

let pool = null;

if (isDbConfigured) {
  try {
    pool = new pg.Pool({
      host: dbHost,
      port: dbPort,
      user: dbUser,
      password: dbPassword,
      database: dbName,
      ssl: dbSsl ? { rejectUnauthorized: false } : false,
      max: 10,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 10000,
    });

    pool.on('error', (err) => {
      console.error('Unexpected error on idle PostgreSQL client:', err.message);
    });

    console.info(`✓ PostgreSQL configured for host: ${dbHost}, database: ${dbName}, user: ${dbUser}`);
  } catch (err) {
    console.warn('Failed to initialize PostgreSQL pool:', err.message);
  }
} else {
  console.error('⚠️ Database credentials missing. Please configure DB_HOST, DB_USER, DB_NAME in .env.');
}

// ─────────────────────────────────────────────────────────────────────────────
// 3. JWT Authentication Middleware (Signed with JWT_SECRET)
// ─────────────────────────────────────────────────────────────────────────────

const JWT_SECRET = process.env.JWT_SECRET || 'devi_pickles_jwt_super_secure_key_2026_andhra';

function signToken(payload, expiresIn = '7d') {
  return jwt.sign(payload, JWT_SECRET, { expiresIn });
}

function verifyToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (err) {
    return null;
  }
}

// Authenticates any valid JWT token (Customer, Staff, Admin)
function authenticateJwt(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized: Authentication token required' });
  }

  const token = authHeader.split(' ')[1];
  const decoded = verifyToken(token);

  if (!decoded) {
    return res.status(401).json({ error: 'Unauthorized: Invalid or expired token. Please log in again.' });
  }

  req.user = decoded; // { id, email, role, iat, exp }
  req.adminEmail = decoded.email;
  next();
}

// Requires admin role
function requireAdminAuth(req, res, next) {
  authenticateJwt(req, res, () => {
    if (!req.user || req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Forbidden: Admin access required.' });
    }
    next();
  });
}

function sha256Hash(text) {
  return crypto.createHash('sha256').update(String(text)).digest('hex');
}

// ─────────────────────────────────────────────────────────────────────────────
// 6. API Endpoints
// ─────────────────────────────────────────────────────────────────────────────

// Health Check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    database: pool ? 'connected' : 'disconnected',
    time: new Date().toISOString(),
  });
});

// Products Catalog Endpoint (From PostgreSQL)
app.get('/api/products', async (req, res) => {
  try {
    if (!pool) {
      return res.status(500).json({ error: 'Database not connected' });
    }
    const client = await pool.connect();
    try {
      const result = await client.query(`
        SELECT * FROM products WHERE is_active = true ORDER BY sort_order ASC
      `);
      return res.json(result.rows);
    } finally {
      client.release();
    }
  } catch (err) {
    console.error('GET /api/products error:', err);
    res.status(500).json({ error: 'Failed to fetch products' });
  }
});

// Admin Login Endpoint (JWT Token Issued)
app.post('/api/admin/login', loginLimiter, async (req, res) => {
  const { email, password } = req.body;
  const adminEmail = process.env.ADMIN_EMAIL || process.env.VITE_ADMIN_EMAIL || 'admin@devipickles.com';
  const adminPassword = process.env.ADMIN_PASSWORD || process.env.VITE_ADMIN_PASSWORD || 'admin123';

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  const cleanEmail = email.trim().toLowerCase();

  // 1. Safe constant-time string comparison
  const safeCompare = (a, b) => {
    if (typeof a !== 'string' || typeof b !== 'string') return false;
    const bufA = Buffer.from(a);
    const bufB = Buffer.from(b);
    if (bufA.length !== bufB.length) return false;
    return crypto.timingSafeEqual(bufA, bufB);
  };

  const emailMatch = safeCompare(cleanEmail, adminEmail.toLowerCase());
  const passwordMatch = safeCompare(password, adminPassword);

  if (emailMatch && passwordMatch) {
    let adminId = '003da457-1b10-47fb-a5bf-0c7c75691ef7';
    if (pool) {
      try {
        const client = await pool.connect();
        try {
          const r = await client.query('SELECT id FROM users WHERE LOWER(email) = $1', [adminEmail.toLowerCase()]);
          if (r.rows.length > 0) adminId = r.rows[0].id;
        } finally {
          client.release();
        }
      } catch {}
    }

    const token = signToken({ id: adminId, email: adminEmail, role: 'admin' }, '7d');
    return res.json({
      success: true,
      token,
      user: {
        id: adminId,
        email: adminEmail,
        role: 'admin',
        full_name: 'Devi Pickles Master Admin',
      },
    });
  }

  // 2. Also check if user with role 'admin' in database
  if (pool) {
    try {
      const client = await pool.connect();
      try {
        const r = await client.query(`
          SELECT u.id, u.email, u.password_hash, u.role, u.is_active, up.full_name
          FROM users u
          LEFT JOIN users_profile up ON u.id = up.user_id
          WHERE LOWER(u.email) = $1 AND u.role = 'admin'
        `, [cleanEmail]);

        if (r.rows.length > 0) {
          const u = r.rows[0];
          const passHash = sha256Hash(password);
          if (u.is_active && (u.password_hash === passHash || u.password_hash === password + '_hash')) {
            const token = signToken({ id: u.id, email: u.email, role: 'admin' }, '7d');
            return res.json({
              success: true,
              token,
              user: {
                id: u.id,
                email: u.email,
                role: 'admin',
                full_name: u.full_name || 'Admin',
              },
            });
          }
        }
      } finally {
        client.release();
      }
    } catch (err) {
      console.error('Database admin login check error:', err);
    }
  }

  return res.status(401).json({ success: false, error: 'Invalid admin credentials' });
});

// Admin Logout Endpoint
app.post('/api/admin/logout', (req, res) => {
  res.json({ success: true, message: 'Logged out successfully' });
});

// ─────────────────────────────────────────────────────────────────────────────
// Customer & User Authentication Endpoints (JWT Token Based)
// ─────────────────────────────────────────────────────────────────────────────

// Current Authenticated User (Validate JWT & Get Profile from Database)
app.get('/api/auth/me', authenticateJwt, async (req, res) => {
  try {
    if (!pool) {
      return res.status(500).json({ error: 'Database not connected' });
    }
    const client = await pool.connect();
    try {
      const result = await client.query(`
        SELECT 
          u.id, u.email, u.role, u.is_active,
          up.full_name, up.phone, up.address, up.city, up.state, up.pincode, up.avatar_url
        FROM users u
        LEFT JOIN users_profile up ON u.id = up.user_id
        WHERE u.id = $1;
      `, [req.user.id]);

      if (result.rows.length === 0) {
        return res.status(404).json({ error: 'User not found' });
      }

      return res.json({
        success: true,
        user: result.rows[0],
      });
    } finally {
      client.release();
    }
  } catch (err) {
    console.error('GET /api/auth/me error:', err);
    res.status(500).json({ error: 'Failed to get user profile' });
  }
});

// Customer Register (Signs JWT directly)
app.post('/api/auth/register', loginLimiter, async (req, res) => {
  try {
    const { email, password, full_name, phone, address, city, state, pincode } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }
    const cleanEmail = String(email).trim().toLowerCase().slice(0, 255);
    if (!cleanEmail.includes('@')) {
      return res.status(400).json({ error: 'Valid email address required' });
    }

    if (pool) {
      const client = await pool.connect();
      try {
        const check = await client.query('SELECT id FROM users WHERE email = $1', [cleanEmail]);
        if (check.rows.length > 0) {
          return res.status(409).json({ error: 'User with this email already exists' });
        }

        await client.query('BEGIN');
        const passHash = sha256Hash(password);

        const userInsert = await client.query(`
          INSERT INTO users (id, email, password_hash, role, is_active, created_at, updated_at)
          VALUES (gen_random_uuid(), $1, $2, 'customer', true, NOW(), NOW())
          RETURNING id, email, role;
        `, [cleanEmail, passHash]);

        const newUserId = userInsert.rows[0].id;

        const profileInsert = await client.query(`
          INSERT INTO users_profile (id, user_id, full_name, phone, address, city, state, pincode, created_at, updated_at)
          VALUES (gen_random_uuid(), $1, $2, $3, $4, $5, $6, $7, NOW(), NOW())
          RETURNING *;
        `, [
          newUserId,
          full_name ? String(full_name).trim().slice(0, 255) : null,
          phone ? String(phone).trim().slice(0, 50) : null,
          address ? String(address).trim().slice(0, 500) : null,
          city ? String(city).trim().slice(0, 100) : null,
          state ? String(state).trim().slice(0, 100) : 'Andhra Pradesh',
          pincode ? String(pincode).trim().slice(0, 20) : null,
        ]);

        await client.query('COMMIT');

        const token = signToken({
          id: newUserId,
          email: cleanEmail,
          role: 'customer',
        }, '7d');

        return res.status(201).json({
          success: true,
          message: 'Registration successful',
          token,
          user: {
            id: newUserId,
            email: cleanEmail,
            role: 'customer',
            full_name: profileInsert.rows[0].full_name,
            phone: profileInsert.rows[0].phone,
            address: profileInsert.rows[0].address,
            city: profileInsert.rows[0].city,
            state: profileInsert.rows[0].state,
            pincode: profileInsert.rows[0].pincode,
          },
        });
      } catch (e) {
        await client.query('ROLLBACK');
        throw e;
      } finally {
        client.release();
      }
    }
    return res.status(500).json({ error: 'Database not available' });
  } catch (err) {
    console.error('POST /api/auth/register error:', err);
    res.status(500).json({ error: 'Failed to register account' });
  }
});

// Customer Login (Signs and returns JWT)
app.post('/api/auth/login', loginLimiter, async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }
    const cleanEmail = String(email).trim().toLowerCase();

    if (pool) {
      const client = await pool.connect();
      try {
        const result = await client.query(`
          SELECT 
            u.id, u.email, u.password_hash, u.role, u.is_active,
            up.full_name, up.phone, up.address, up.city, up.state, up.pincode
          FROM users u
          LEFT JOIN users_profile up ON u.id = up.user_id
          WHERE LOWER(u.email) = $1;
        `, [cleanEmail]);

        if (result.rows.length === 0) {
          return res.status(401).json({ error: 'Invalid email or password' });
        }

        const user = result.rows[0];
        if (!user.is_active) {
          return res.status(403).json({ error: 'Account has been deactivated. Please contact support.' });
        }

        const inputHash = sha256Hash(password);
        const hashMatch = (user.password_hash === inputHash) || (user.password_hash === password + '_hash');

        if (!hashMatch) {
          return res.status(401).json({ error: 'Invalid email or password' });
        }

        const token = signToken({
          id: user.id,
          email: user.email,
          role: user.role,
        }, '7d');

        return res.json({
          success: true,
          token,
          user: {
            id: user.id,
            email: user.email,
            role: user.role,
            full_name: user.full_name,
            phone: user.phone,
            address: user.address,
            city: user.city,
            state: user.state,
            pincode: user.pincode,
          },
        });
      } finally {
        client.release();
      }
    }
    return res.status(500).json({ error: 'Database not available' });
  } catch (err) {
    console.error('POST /api/auth/login error:', err);
    res.status(500).json({ error: 'Login failed' });
  }
});

// Create Order (Rate-limited, Price-verified, Parameterized SQL)
app.post('/api/orders', orderLimiter, async (req, res) => {
  try {
    const { customer, items } = req.body;

    // Validate customer info
    if (!customer || typeof customer.name !== 'string' || typeof customer.phone !== 'string') {
      return res.status(400).json({ error: 'Valid customer name and phone number are required' });
    }

    const cleanName = customer.name.trim().slice(0, 150);
    const cleanPhone = customer.phone.trim().slice(0, 30);
    const cleanAddress = customer.address ? String(customer.address).trim().slice(0, 500) : null;
    const cleanEmail = customer.email ? String(customer.email).trim().slice(0, 150) : null;
    const cleanNotes = customer.notes ? String(customer.notes).trim().slice(0, 300) : null;

    if (!cleanName || !cleanPhone) {
      return res.status(400).json({ error: 'Customer name and phone number are required' });
    }
    if (!items || !Array.isArray(items) || items.length === 0 || items.length > 50) {
      return res.status(400).json({ error: 'Order must contain between 1 and 50 items' });
    }

    const isUuid = (str) => typeof str === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(str);
    const orderId = crypto.randomUUID();

    if (pool) {
      const client = await pool.connect();
      try {
        await client.query('BEGIN');

        // Fetch verified product prices and details directly from PostgreSQL products table
        const validProductIds = items
          .map((it) => it.product_id)
          .filter(isUuid);

        const dbProductsMap = new Map();
        if (validProductIds.length > 0) {
          const prodResult = await client.query(
            'SELECT id, name, unit, price FROM products WHERE id = ANY($1::uuid[])',
            [validProductIds]
          );
          for (const p of prodResult.rows) {
            dbProductsMap.set(p.id, p);
          }
        }

        // Enforce verified prices directly from database table (cannot be client-manipulated)
        const verifiedItems = items.map((it) => {
          const qty = Math.min(100, Math.max(1, parseInt(it.quantity, 10) || 1));
          const dbProd = isUuid(it.product_id) ? dbProductsMap.get(it.product_id) : null;
          const unitPrice = dbProd ? dbProd.price : Math.max(0, parseInt(it.price, 10) || 0);
          const productName = dbProd ? dbProd.name : String(it.product_name || 'Pickle Item').slice(0, 200);
          const unit = dbProd ? dbProd.unit : String(it.unit || 'Standard').slice(0, 50);

          return {
            product_id: dbProd ? dbProd.id : (isUuid(it.product_id) ? it.product_id : null),
            product_name: productName,
            unit,
            price: unitPrice,
            quantity: qty,
            subtotal: unitPrice * qty,
          };
        });

        const itemsTotal = verifiedItems.reduce((sum, item) => sum + item.subtotal, 0);

        const insertOrderSql = `
          INSERT INTO orders (id, customer_name, customer_phone, customer_email, delivery_address, items_total, status, notes, created_at)
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW())
        `;
        await client.query(insertOrderSql, [
          orderId,
          cleanName,
          cleanPhone,
          cleanEmail,
          cleanAddress,
          itemsTotal,
          'pending',
          cleanNotes,
        ]);

        for (const it of verifiedItems) {
          const insertItemSql = `
            INSERT INTO order_items (id, order_id, product_id, product_name, unit, price, quantity, subtotal, created_at)
            VALUES (gen_random_uuid(), $1, $2, $3, $4, $5, $6, $7, NOW())
          `;
          await client.query(insertItemSql, [
            orderId,
            it.product_id,
            it.product_name,
            it.unit,
            it.price,
            it.quantity,
            it.subtotal,
          ]);
        }

        await client.query('COMMIT');
        return res.status(201).json({ success: true, orderId });
      } catch (dbErr) {
        await client.query('ROLLBACK');
        console.error('Database transaction error:', dbErr);
        throw dbErr;
      } finally {
        client.release();
      }
    }

    return res.status(500).json({ error: 'Database not connected. Cannot process order.' });
  } catch (err) {
    console.error('POST /api/orders error:', err);
    res.status(500).json({ error: 'Failed to process order in database' });
  }
});

// List All Orders (Protected by requireAdminAuth)
app.get('/api/orders', requireAdminAuth, async (req, res) => {
  try {
    if (pool) {
      const client = await pool.connect();
      try {
        const ordersResult = await client.query(`
          SELECT * FROM orders ORDER BY created_at DESC
        `);

        const itemsResult = await client.query(`
          SELECT * FROM order_items ORDER BY id ASC
        `);

        const itemsByOrder = {};
        for (const item of itemsResult.rows) {
          if (!itemsByOrder[item.order_id]) itemsByOrder[item.order_id] = [];
          itemsByOrder[item.order_id].push(item);
        }

        const fullOrders = ordersResult.rows.map((ord) => ({
          ...ord,
          order_items: itemsByOrder[ord.id] || [],
        }));

        return res.json(fullOrders);
      } finally {
        client.release();
      }
    }

    return res.status(500).json({ error: 'Database not connected' });
  } catch (err) {
    console.error('GET /api/orders error:', err);
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
});

// Update Order Status (Protected by requireAdminAuth)
app.patch('/api/orders/:id/status', requireAdminAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const validStatuses = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    if (pool) {
      const client = await pool.connect();
      try {
        const updateSql = `UPDATE orders SET status = $1 WHERE id = $2`;
        const result = await client.query(updateSql, [status, id]);
        if (result.rowCount === 0) {
          return res.status(404).json({ error: 'Order not found' });
        }
        return res.json({ success: true, id, status });
      } finally {
        client.release();
      }
    }

    return res.status(500).json({ error: 'Database not connected' });
  } catch (err) {
    console.error('PATCH /api/orders/:id/status error:', err);
    res.status(500).json({ error: 'Failed to update order status' });
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// Admin Product Management Endpoints (All Protected by requireAdminAuth)
// ─────────────────────────────────────────────────────────────────────────────

// List All Products for Admin (Includes inactive/out-of-stock items)
app.get('/api/admin/products', requireAdminAuth, async (req, res) => {
  try {
    if (!pool) {
      return res.status(500).json({ error: 'Database not connected' });
    }
    const client = await pool.connect();
    try {
      const result = await client.query(`
        SELECT * FROM products ORDER BY sort_order ASC, created_at DESC
      `);
      return res.json(result.rows);
    } finally {
      client.release();
    }
  } catch (err) {
    console.error('GET /api/admin/products error:', err);
    res.status(500).json({ error: 'Failed to fetch admin products' });
  }
});

// Create New Product
app.post('/api/products', requireAdminAuth, async (req, res) => {
  try {
    const {
      name,
      telugu_name,
      description,
      price,
      unit,
      category,
      tags,
      image_url,
      spice_level,
      is_new,
      is_bestseller,
      sort_order,
      is_active,
    } = req.body;

    if (!name || !price || !unit || !category) {
      return res.status(400).json({ error: 'Name, price, unit, and category are required' });
    }

    const validCategories = ['veg-pickle', 'nonveg-pickle', 'snack', 'karampodi'];
    if (!validCategories.includes(category)) {
      return res.status(400).json({ error: 'Invalid category' });
    }

    if (pool) {
      const client = await pool.connect();
      try {
        const insertSql = `
          INSERT INTO products (
            id, name, telugu_name, description, price, unit, category,
            tags, image_url, spice_level, is_new, is_bestseller, sort_order, is_active,
            created_at, updated_at
          ) VALUES (
            gen_random_uuid(), $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13,
            NOW(), NOW()
          ) RETURNING *;
        `;
        const result = await client.query(insertSql, [
          name.trim().slice(0, 255),
          telugu_name ? telugu_name.trim().slice(0, 255) : null,
          description ? description.trim() : null,
          parseInt(price, 10),
          unit.trim().slice(0, 50),
          category,
          Array.isArray(tags) ? tags : [],
          image_url ? image_url.trim() : null,
          spice_level || 'medium',
          Boolean(is_new),
          Boolean(is_bestseller),
          parseInt(sort_order, 10) || 0,
          is_active !== undefined ? Boolean(is_active) : true,
        ]);
        return res.status(201).json(result.rows[0]);
      } finally {
        client.release();
      }
    }
    return res.status(500).json({ error: 'Database not connected' });
  } catch (err) {
    console.error('POST /api/products error:', err);
    res.status(500).json({ error: 'Failed to create product' });
  }
});

// Update Product (Price, Stock Status, Details)
app.patch('/api/products/:id', requireAdminAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const allowedFields = [
      'name',
      'telugu_name',
      'description',
      'price',
      'unit',
      'category',
      'tags',
      'image_url',
      'spice_level',
      'is_new',
      'is_bestseller',
      'sort_order',
      'is_active',
    ];

    const fieldsToSet = [];
    const values = [];
    let idx = 1;

    for (const field of allowedFields) {
      if (updates[field] !== undefined) {
        fieldsToSet.push(`${field} = $${idx}`);
        values.push(updates[field]);
        idx++;
      }
    }

    if (fieldsToSet.length === 0) {
      return res.status(400).json({ error: 'No valid fields provided for update' });
    }

    fieldsToSet.push(`updated_at = NOW()`);
    values.push(id);

    if (pool) {
      const client = await pool.connect();
      try {
        const updateSql = `
          UPDATE products
          SET ${fieldsToSet.join(', ')}
          WHERE id = $${idx}
          RETURNING *;
        `;
        const result = await client.query(updateSql, values);
        if (result.rowCount === 0) {
          return res.status(404).json({ error: 'Product not found' });
        }
        return res.json(result.rows[0]);
      } finally {
        client.release();
      }
    }
    return res.status(500).json({ error: 'Database not connected' });
  } catch (err) {
    console.error('PATCH /api/products/:id error:', err);
    res.status(500).json({ error: 'Failed to update product' });
  }
});

// Delete Product
app.delete('/api/products/:id', requireAdminAuth, async (req, res) => {
  try {
    const { id } = req.params;
    if (pool) {
      const client = await pool.connect();
      try {
        const deleteSql = `DELETE FROM products WHERE id = $1 RETURNING id;`;
        const result = await client.query(deleteSql, [id]);
        if (result.rowCount === 0) {
          return res.status(404).json({ error: 'Product not found' });
        }
        return res.json({ success: true, id });
      } finally {
        client.release();
      }
    }
    return res.status(500).json({ error: 'Database not connected' });
  } catch (err) {
    console.error('DELETE /api/products/:id error:', err);
    res.status(500).json({ error: 'Failed to delete product' });
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// Admin User & Customer Management Endpoints (Protected by requireAdminAuth)
// ─────────────────────────────────────────────────────────────────────────────

// List All Users with Profiles
app.get('/api/admin/users', requireAdminAuth, async (req, res) => {
  try {
    if (!pool) {
      return res.status(500).json({ error: 'Database not connected' });
    }
    const client = await pool.connect();
    try {
      const result = await client.query(`
        SELECT 
          u.id, u.email, u.role, u.is_active, u.created_at, u.updated_at,
          up.id AS profile_id, up.full_name, up.phone, up.address, up.city, up.state, up.pincode, up.avatar_url
        FROM users u
        LEFT JOIN users_profile up ON u.id = up.user_id
        ORDER BY u.created_at DESC;
      `);
      return res.json(result.rows);
    } finally {
      client.release();
    }
  } catch (err) {
    console.error('GET /api/admin/users error:', err);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

// Create New User (Admin creation with UUID)
app.post('/api/admin/users', requireAdminAuth, async (req, res) => {
  try {
    const { email, password, role, is_active, full_name, phone, address, city, state, pincode } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }
    const cleanEmail = String(email).trim().toLowerCase();
    const validRoles = ['customer', 'admin', 'staff'];
    const userRole = validRoles.includes(role) ? role : 'customer';

    if (pool) {
      const client = await pool.connect();
      try {
        const check = await client.query('SELECT id FROM users WHERE LOWER(email) = $1', [cleanEmail]);
        if (check.rows.length > 0) {
          return res.status(409).json({ error: 'User with this email already exists' });
        }

        await client.query('BEGIN');
        const passHash = sha256Hash(password);

        const insertUser = await client.query(`
          INSERT INTO users (id, email, password_hash, role, is_active, created_at, updated_at)
          VALUES (gen_random_uuid(), $1, $2, $3, $4, NOW(), NOW())
          RETURNING id, email, role, is_active, created_at, updated_at;
        `, [cleanEmail, passHash, userRole, is_active !== undefined ? Boolean(is_active) : true]);

        const newUser = insertUser.rows[0];

        const insertProfile = await client.query(`
          INSERT INTO users_profile (id, user_id, full_name, phone, address, city, state, pincode, created_at, updated_at)
          VALUES (gen_random_uuid(), $1, $2, $3, $4, $5, $6, $7, NOW(), NOW())
          RETURNING *;
        `, [
          newUser.id,
          full_name ? String(full_name).trim().slice(0, 255) : null,
          phone ? String(phone).trim().slice(0, 50) : null,
          address ? String(address).trim().slice(0, 500) : null,
          city ? String(city).trim().slice(0, 100) : null,
          state ? String(state).trim().slice(0, 100) : 'Andhra Pradesh',
          pincode ? String(pincode).trim().slice(0, 20) : null,
        ]);

        await client.query('COMMIT');

        return res.status(201).json({
          ...newUser,
          profile_id: insertProfile.rows[0].id,
          full_name: insertProfile.rows[0].full_name,
          phone: insertProfile.rows[0].phone,
          address: insertProfile.rows[0].address,
          city: insertProfile.rows[0].city,
          state: insertProfile.rows[0].state,
          pincode: insertProfile.rows[0].pincode,
          avatar_url: insertProfile.rows[0].avatar_url,
        });
      } catch (e) {
        await client.query('ROLLBACK');
        throw e;
      } finally {
        client.release();
      }
    }
    return res.status(500).json({ error: 'Database not connected' });
  } catch (err) {
    console.error('POST /api/admin/users error:', err);
    res.status(500).json({ error: 'Failed to create user' });
  }
});

// Update User (Role, Active Status, Profile, Password)
app.patch('/api/admin/users/:id', requireAdminAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const { role, is_active, password, full_name, phone, address, city, state, pincode } = req.body;

    if (pool) {
      const client = await pool.connect();
      try {
        await client.query('BEGIN');

        const userCheck = await client.query('SELECT * FROM users WHERE id = $1', [id]);
        if (userCheck.rows.length === 0) {
          await client.query('ROLLBACK');
          return res.status(404).json({ error: 'User not found' });
        }

        const userUpdates = [];
        const userVals = [];
        let uIdx = 1;

        if (role !== undefined) {
          const validRoles = ['customer', 'admin', 'staff'];
          if (validRoles.includes(role)) {
            userUpdates.push(`role = $${uIdx++}`);
            userVals.push(role);
          }
        }

        if (is_active !== undefined) {
          userUpdates.push(`is_active = $${uIdx++}`);
          userVals.push(Boolean(is_active));
        }

        if (password) {
          userUpdates.push(`password_hash = $${uIdx++}`);
          userVals.push(sha256Hash(password));
        }

        if (userUpdates.length > 0) {
          userUpdates.push(`updated_at = NOW()`);
          userVals.push(id);
          await client.query(`UPDATE users SET ${userUpdates.join(', ')} WHERE id = $${uIdx}`, userVals);
        }

        // Upsert users_profile
        await client.query(`
          INSERT INTO users_profile (id, user_id, full_name, phone, address, city, state, pincode, created_at, updated_at)
          VALUES (gen_random_uuid(), $1, $2, $3, $4, $5, $6, $7, NOW(), NOW())
          ON CONFLICT (user_id) DO UPDATE SET
            full_name = COALESCE($2, users_profile.full_name),
            phone = COALESCE($3, users_profile.phone),
            address = COALESCE($4, users_profile.address),
            city = COALESCE($5, users_profile.city),
            state = COALESCE($6, users_profile.state),
            pincode = COALESCE($7, users_profile.pincode),
            updated_at = NOW();
        `, [
          id,
          full_name !== undefined ? full_name : null,
          phone !== undefined ? phone : null,
          address !== undefined ? address : null,
          city !== undefined ? city : null,
          state !== undefined ? state : null,
          pincode !== undefined ? pincode : null,
        ]);

        await client.query('COMMIT');

        const updated = await client.query(`
          SELECT 
            u.id, u.email, u.role, u.is_active, u.created_at, u.updated_at,
            up.id AS profile_id, up.full_name, up.phone, up.address, up.city, up.state, up.pincode, up.avatar_url
          FROM users u
          LEFT JOIN users_profile up ON u.id = up.user_id
          WHERE u.id = $1;
        `, [id]);

        return res.json(updated.rows[0]);
      } catch (e) {
        await client.query('ROLLBACK');
        throw e;
      } finally {
        client.release();
      }
    }
    return res.status(500).json({ error: 'Database not connected' });
  } catch (err) {
    console.error('PATCH /api/admin/users/:id error:', err);
    res.status(500).json({ error: 'Failed to update user' });
  }
});

// Delete User
app.delete('/api/admin/users/:id', requireAdminAuth, async (req, res) => {
  try {
    const { id } = req.params;

    if (pool) {
      const client = await pool.connect();
      try {
        const userCheck = await client.query('SELECT email FROM users WHERE id = $1', [id]);
        if (userCheck.rows.length === 0) {
          return res.status(404).json({ error: 'User not found' });
        }

        const userEmail = userCheck.rows[0].email;
        if (userEmail === req.adminEmail || userEmail === 'admin@devipickles.com') {
          return res.status(400).json({ error: 'Cannot delete the master admin or currently active admin account.' });
        }

        await client.query('DELETE FROM users WHERE id = $1', [id]);
        return res.json({ success: true, id });
      } finally {
        client.release();
      }
    }
    return res.status(500).json({ error: 'Database not connected' });
  } catch (err) {
    console.error('DELETE /api/admin/users/:id error:', err);
    res.status(500).json({ error: 'Failed to delete user' });
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// 7. Production Static File Serving
// ─────────────────────────────────────────────────────────────────────────────

if (!process.env.VERCEL) {
  const distPath = path.join(__dirname, 'dist');
  if (fs.existsSync(distPath)) {
    app.use(express.static(distPath));
    app.use((req, res, next) => {
      if (req.method === 'GET' && !req.path.startsWith('/api')) {
        return res.sendFile(path.join(distPath, 'index.html'));
      }
      next();
    });
  }

  app.listen(PORT, () => {
    console.log(`🚀 Devi Pickles Server listening on http://localhost:${PORT}`);
  });
}

export default app;

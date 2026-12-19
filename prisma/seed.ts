import { PrismaClient } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import { Pool } from 'pg'
import bcrypt from 'bcryptjs'
import * as dotenv from 'dotenv'
import { UnitType } from '@prisma/client'

dotenv.config()

const pool = new Pool({ connectionString: process.env.DATABASE_URL })
const adapter = new PrismaPg(pool)
const prisma = new PrismaClient({ adapter })

async function main() {
  console.log("🌱 Seeding Uncle Sam's Apartment...")

  // ── Admin user ──────────────────────────────────
  const passwordHash = await bcrypt.hash('Admin@1234', 12)
  await prisma.user.upsert({
    where:  { email: 'unglesam@gmail.com' },
    update: {},
    create: {
      name:         'Uncle Sam',
      email:        'unglesam@gmail.com',
      passwordHash,
      role:         'ADMIN',
    },
  })
  console.log('✅ Admin user created')

  // ── Settings ────────────────────────────────────
  const settings = [
    { key: 'apartment_name',           value: "Uncle Sam's Apartment" },
    { key: 'apartment_address',        value: 'Nyayo Gate B, Naivas Court, Embakasi, Nairobi' },
    { key: 'apartment_email',          value: 'unglesam@gmail.com' },
    { key: 'apartment_phone',          value: '0738822454' },
    { key: 'water_rate_per_unit',      value: '50' },
    { key: 'wifi_monthly_fee',         value: '500' },
    { key: 'rent_due_day',             value: '5' },
    { key: 'invoice_prefix',           value: 'INV' },
    { key: 'bedsitter_default_rent',   value: '8500' },
    { key: 'one_bedroom_default_rent', value: '12000' },
    { key: 'two_bedroom_default_rent', value: '18000' },
  ]

  for (const s of settings) {
    await prisma.setting.upsert({
      where:  { key: s.key },
      update: { value: s.value },
      create: s,
    })
  }
  console.log('✅ Settings seeded')

  // ── Units ────────────────────────────────────────
  const units = [
    { unitNumber: 'GF-1', floor: 'GF', type: 'BEDSITTER',   rentAmount: 8500,  wifiIncluded: true,  wifiMonthlyFee: 500, waterMeterNo: 'WM-GF1' },
    { unitNumber: 'GF-2', floor: 'GF', type: 'ONE_BEDROOM',  rentAmount: 12000, wifiIncluded: true,  wifiMonthlyFee: 500, waterMeterNo: 'WM-GF2' },
    { unitNumber: 'GF-3', floor: 'GF', type: 'BEDSITTER',   rentAmount: 8500,  wifiIncluded: false, wifiMonthlyFee: 0,   waterMeterNo: 'WM-GF3' },
    { unitNumber: '1F-1', floor: '1F', type: 'BEDSITTER',   rentAmount: 8500,  wifiIncluded: true,  wifiMonthlyFee: 500, waterMeterNo: 'WM-1F1' },
    { unitNumber: '1F-2', floor: '1F', type: 'ONE_BEDROOM',  rentAmount: 12000, wifiIncluded: true,  wifiMonthlyFee: 500, waterMeterNo: 'WM-1F2' },
    { unitNumber: '1F-3', floor: '1F', type: 'TWO_BEDROOM',  rentAmount: 18000, wifiIncluded: true,  wifiMonthlyFee: 500, waterMeterNo: 'WM-1F3' },
    { unitNumber: '1F-4', floor: '1F', type: 'BEDSITTER',   rentAmount: 8500,  wifiIncluded: false, wifiMonthlyFee: 0,   waterMeterNo: 'WM-1F4' },
    { unitNumber: '2F-1', floor: '2F', type: 'BEDSITTER',   rentAmount: 8500,  wifiIncluded: true,  wifiMonthlyFee: 500, waterMeterNo: 'WM-2F1' },
    { unitNumber: '2F-2', floor: '2F', type: 'ONE_BEDROOM',  rentAmount: 12000, wifiIncluded: true,  wifiMonthlyFee: 500, waterMeterNo: 'WM-2F2' },
    { unitNumber: '2F-3', floor: '2F', type: 'TWO_BEDROOM',  rentAmount: 18000, wifiIncluded: false, wifiMonthlyFee: 0,   waterMeterNo: 'WM-2F3' },
    { unitNumber: '2F-4', floor: '2F', type: 'BEDSITTER',   rentAmount: 8500,  wifiIncluded: true,  wifiMonthlyFee: 500, waterMeterNo: 'WM-2F4' },
    { unitNumber: '3F-1', floor: '3F', type: 'BEDSITTER',   rentAmount: 8500,  wifiIncluded: true,  wifiMonthlyFee: 500, waterMeterNo: 'WM-3F1' },
    { unitNumber: '3F-2', floor: '3F', type: 'ONE_BEDROOM',  rentAmount: 12000, wifiIncluded: true,  wifiMonthlyFee: 500, waterMeterNo: 'WM-3F2' },
    { unitNumber: '3F-3', floor: '3F', type: 'BEDSITTER',   rentAmount: 8500,  wifiIncluded: false, wifiMonthlyFee: 0,   waterMeterNo: 'WM-3F3' },
  ]

  for (const u of units) {
    await prisma.unit.upsert({
      where:  { unitNumber: u.unitNumber },
      update: {},
      create: {
        unitNumber:     u.unitNumber,
        floor:          u.floor,
        type:           u.type as UnitType,
        rentAmount:     u.rentAmount,
        wifiIncluded:   u.wifiIncluded,
        wifiMonthlyFee: u.wifiMonthlyFee,
        waterMeterNo:   u.waterMeterNo,
        status:         'VACANT',
      },
    })
  }
  console.log('✅ 14 units seeded')

  // ── Sample tenants ───────────────────────────────
  const gf1 = await prisma.unit.findUnique({ where: { unitNumber: 'GF-1' } })
  const f11  = await prisma.unit.findUnique({ where: { unitNumber: '1F-1' } })
  const f12  = await prisma.unit.findUnique({ where: { unitNumber: '1F-2' } })

  if (gf1 && f11 && f12) {
    const tenants = [
      { unit: gf1, fullName: 'James Mwangi',  phone: '0712345678', idNumber: '12345678', moveInDate: new Date('2025-01-01'), depositPaid: 8500  },
      { unit: f11, fullName: 'Patrick Otieno', phone: '0734567890', idNumber: '34567890', moveInDate: new Date('2024-10-01'), depositPaid: 8500  },
      { unit: f12, fullName: 'Amina Hassan',   phone: '0745678901', idNumber: '45678901', moveInDate: new Date('2025-06-01'), depositPaid: 12000 },
    ]

    for (const t of tenants) {
      const exists = await prisma.tenant.findFirst({ where: { phone: t.phone } })
      if (!exists) {
        await prisma.tenant.create({
          data: {
            unitId:      t.unit.id,
            fullName:    t.fullName,
            phone:       t.phone,
            idNumber:    t.idNumber,
            moveInDate:  t.moveInDate,
            depositPaid: t.depositPaid,
            status:      'ACTIVE',
          },
        })
        await prisma.unit.update({
          where: { id: t.unit.id },
          data:  { status: 'OCCUPIED' },
        })
      }
    }
    console.log('✅ 3 sample tenants seeded')
  }

  console.log('\n🎉 Done!')
  console.log('   Email:    unglesam@gmail.com')
  console.log('   Password: Admin@1234')
}

main()
  .catch((e) => { console.error(e); process.exit(1) })
  .finally(async () => { await prisma.$disconnect() })
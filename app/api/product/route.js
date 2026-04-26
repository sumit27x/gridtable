import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const filePath = path.join(process.cwd(), 'data', 'products.json');

const cleanRow = (body) => ({
  id: body.id,
  UserName: body.UserName ?? '',
  Email: body.Email ?? '',
  Contact: body.Contact ?? '',
  DOB: body.DOB ?? '',
  Age: body.Age ?? 0,
  Location: body.Location ?? '',
})

export async function GET() {
  const file = fs.readFileSync(filePath, 'utf-8');
  return NextResponse.json(JSON.parse(file));
}

export async function POST(req) {
  const body = await req.json();

  const file = fs.readFileSync(filePath, 'utf-8');
  let data = JSON.parse(file);

  const alreadyExists = data.some(item => item.id === body.id);
  if (alreadyExists) {
    return NextResponse.json({ success: false, reason: 'duplicate' });
  }

  data.push(cleanRow(body)); 

  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
  return NextResponse.json({ success: true });
}

export async function PUT(req) {
  const body = await req.json();

  const file = fs.readFileSync(filePath, 'utf-8');
  let data = JSON.parse(file);

  data = data.map(item =>
    item.id === body.id
      ? cleanRow(body)   
      : item
  );

  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
  return NextResponse.json({ success: true });
}
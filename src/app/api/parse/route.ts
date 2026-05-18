import { NextRequest, NextResponse } from 'next/server';
import { parseUnattendXML } from '@/lib/parser';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json(
        { error: 'No file provided. Please upload an autounattend.xml file.' },
        { status: 400 }
      );
    }

    if (!file.name.endsWith('.xml')) {
      return NextResponse.json(
        { error: 'Invalid file type. Only .xml files are accepted.' },
        { status: 400 }
      );
    }

    const text = await file.text();

    if (!text.includes('<unattend') && !text.includes('<Unattend')) {
      return NextResponse.json(
        {
          error:
            'This does not appear to be a valid Windows unattend file. The root element <unattend> was not found.',
        },
        { status: 400 }
      );
    }

    const parsed = parseUnattendXML(text);

    return NextResponse.json({ success: true, data: parsed });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json(
      {
        error: `Failed to parse XML file: ${message}`,
      },
      { status: 500 }
    );
  }
}

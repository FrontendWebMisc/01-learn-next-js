import { NextRequest, NextResponse } from 'next/server';
import { taskStore } from '../../lib/taskStore';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const id = parseInt(params.id);
  const task = taskStore.getTask(id);
  
  if (!task) {
    return NextResponse.json(
      { error: 'Task not found' },
      { status: 404 }
    );
  }
  
  return NextResponse.json({ task });
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const id = parseInt(params.id);
    const { title, completed } = await request.json();
    
    const updates: { title?: string; completed?: boolean } = {};
    if (title !== undefined) updates.title = title;
    if (completed !== undefined) updates.completed = completed;
    
    const updatedTask = taskStore.updateTask(id, updates);
    
    if (!updatedTask) {
      return NextResponse.json(
        { error: 'Task not found' },
        { status: 404 }
      );
    }
    
    return NextResponse.json({ task: updatedTask });
  } catch (error) {
    return NextResponse.json(
      { error: 'Invalid JSON' },
      { status: 400 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const id = parseInt(params.id);
  const deletedTask = taskStore.deleteTask(id);
  
  if (!deletedTask) {
    return NextResponse.json(
      { error: 'Task not found' },
      { status: 404 }
    );
  }
  
  return NextResponse.json({ task: deletedTask });
}
import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

// GET - Récupérer toutes les annonces actives
export async function GET() {
  try {
    // D'abord, essayons de récupérer les annonces avec le JOIN
    let { data: announcements, error } = await supabase
      .from('announcements')
      .select(`
        *,
        user_profile:user_id (
          name,
          email
        )
      `)
      .eq('status', 'active')
      .order('created_at', { ascending: false });

    // Si le JOIN échoue, récupérons juste les annonces
    if (error) {
      console.log('JOIN échoué, récupération sans user_profile:', error.message);
      
      const { data: simpleAnnouncements, error: simpleError } = await supabase
        .from('announcements')
        .select('*')
        .eq('status', 'active')
        .order('created_at', { ascending: false });

      if (simpleError) {
        console.error('Erreur lors de la récupération des annonces:', simpleError);
        return NextResponse.json(
          { error: 'Erreur lors de la récupération des annonces' },
          { status: 500 }
        );
      }

      // Ajouter des données par défaut pour user_profile
      announcements = simpleAnnouncements?.map(announcement => ({
        ...announcement,
        user_profile: {
          name: 'Utilisateur',
          email: 'email@example.com'
        }
      })) || [];
    }

    return NextResponse.json({ announcements });
  } catch (error) {
    console.error('Erreur serveur:', error);
    return NextResponse.json(
      { error: 'Erreur serveur interne' },
      { status: 500 }
    );
  }
}

// POST - Créer une nouvelle annonce
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    console.log('Données reçues:', body);
    
    const { title, content, category, startDate, endDate, userId } = body;

    // Validation des données
    if (!title || !content || !userId) {
      console.log('Validation échouée:', { title: !!title, content: !!content, userId: !!userId });
      return NextResponse.json(
        { error: 'Titre, contenu et utilisateur sont requis' },
        { status: 400 }
      );
    }

    // Préparation des données pour l'insertion
    const announcementData = {
      user_id: userId,
      title: title.trim(),
      content: content.trim(),
      category: category || null,
      start_date: startDate ? new Date(startDate).toISOString() : null,
      end_date: endDate ? new Date(endDate).toISOString() : null,
      status: 'active',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    console.log('Données préparées pour insertion:', announcementData);

    // Insertion de l'annonce
    const { data: announcement, error } = await supabase
      .from('announcements')
      .insert([announcementData])
      .select()
      .single();

    if (error) {
      console.error('Erreur Supabase lors de la création de l\'annonce:', error);
      return NextResponse.json(
        { error: `Erreur lors de la création de l'annonce: ${error.message}` },
        { status: 500 }
      );
    }

    console.log('Annonce créée avec succès:', announcement);

    return NextResponse.json(
      { 
        message: 'Annonce créée avec succès',
        announcement 
      },
      { status: 201 }
    );

  } catch (error) {
    console.error('Erreur serveur:', error);
    return NextResponse.json(
      { error: `Erreur serveur interne: ${error instanceof Error ? error.message : 'Erreur inconnue'}` },
      { status: 500 }
    );
  }
}

// PUT - Mettre à jour une annonce
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, title, content, category, startDate, endDate, status } = body;

    if (!id) {
      return NextResponse.json(
        { error: 'ID de l\'annonce requis' },
        { status: 400 }
      );
    }

    const updateData: any = {
      updated_at: new Date().toISOString()
    };

    if (title !== undefined) updateData.title = title.trim();
    if (content !== undefined) updateData.content = content.trim();
    if (category !== undefined) updateData.category = category;
    if (startDate !== undefined) updateData.start_date = startDate ? new Date(startDate).toISOString() : null;
    if (endDate !== undefined) updateData.end_date = endDate ? new Date(endDate).toISOString() : null;
    if (status !== undefined) updateData.status = status;

    const { data: announcement, error } = await supabase
      .from('announcements')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Erreur lors de la mise à jour de l\'annonce:', error);
      return NextResponse.json(
        { error: 'Erreur lors de la mise à jour de l\'annonce' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      message: 'Annonce mise à jour avec succès',
      announcement
    });

  } catch (error) {
    console.error('Erreur serveur:', error);
    return NextResponse.json(
      { error: 'Erreur serveur interne' },
      { status: 500 }
    );
  }
}

// DELETE - Supprimer une annonce (soft delete en changeant le statut)
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { error: 'ID de l\'annonce requis' },
        { status: 400 }
      );
    }

    const { error } = await supabase
      .from('announcements')
      .update({ 
        status: 'deleted',
        updated_at: new Date().toISOString()
      })
      .eq('id', id);

    if (error) {
      console.error('Erreur lors de la suppression de l\'annonce:', error);
      return NextResponse.json(
        { error: 'Erreur lors de la suppression de l\'annonce' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      message: 'Annonce supprimée avec succès'
    });

  } catch (error) {
    console.error('Erreur serveur:', error);
    return NextResponse.json(
      { error: 'Erreur serveur interne' },
      { status: 500 }
    );
  }
}

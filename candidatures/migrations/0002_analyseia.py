import django.core.validators
import django.db.models.deletion
from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('candidatures', '0001_initial'),
    ]

    operations = [
        migrations.CreateModel(
            name='AnalyseIA',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('score', models.PositiveSmallIntegerField(help_text='Adéquation profil / offre (sur 100)', validators=[django.core.validators.MinValueValidator(0), django.core.validators.MaxValueValidator(100)])),
                ('resume', models.TextField(blank=True, default='')),
                ('points_forts', models.JSONField(blank=True, default=list)),
                ('points_manquants', models.JSONField(blank=True, default=list)),
                ('competences_correspondantes', models.JSONField(blank=True, default=list)),
                ('modele', models.CharField(blank=True, default='', max_length=100)),
                ('date_analyse', models.DateTimeField(auto_now=True)),
                ('candidature', models.OneToOneField(on_delete=django.db.models.deletion.CASCADE, related_name='analyse_ia', to='candidatures.candidature')),
            ],
            options={
                'verbose_name': 'analyse IA',
                'verbose_name_plural': 'analyses IA',
                'ordering': ['-score'],
            },
        ),
    ]

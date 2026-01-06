using CoursePlatform.Application.DTOs;
using CoursePlatform.Application.Interfaces;
using CoursePlatform.Domain.Entities;

namespace CoursePlatform.Infrastructure.Services;

public class LessonService : ILessonService
{
    private readonly ILessonRepository _lessonRepository;
    private readonly ICourseRepository _courseRepository;

    public LessonService(
        ILessonRepository lessonRepository,
        ICourseRepository courseRepository)
    {
        _lessonRepository = lessonRepository;
        _courseRepository = courseRepository;
    }

    public async Task<LessonDto> CreateLessonAsync(CreateLessonDto createLessonDto)
    {
        // Validar que el curso existe
        var course = await _courseRepository.GetByIdAsync(createLessonDto.CourseId);
        if (course == null)
        {
            throw new InvalidOperationException("El curso especificado no existe");
        }

        // REGLA DE NEGOCIO: El Order debe ser único dentro del mismo curso
        var existingLessons = await _lessonRepository.GetLessonsByCourseIdAsync(createLessonDto.CourseId);
        var existingOrder = existingLessons.FirstOrDefault(l => l.Order == createLessonDto.Order);
        
        if (existingOrder != null)
        {
            throw new InvalidOperationException(
                $"Ya existe una lección con el orden {createLessonDto.Order} en este curso");
        }

        var lesson = new Lesson
        {
            CourseId = createLessonDto.CourseId,
            Title = createLessonDto.Title,
            Order = createLessonDto.Order
        };

        var createdLesson = await _lessonRepository.AddAsync(lesson);

        return MapToDto(createdLesson);
    }

    public async Task<LessonDto> UpdateLessonAsync(Guid id, UpdateLessonDto updateLessonDto)
    {
        var lesson = await _lessonRepository.GetByIdAsync(id);

        if (lesson == null)
        {
            throw new InvalidOperationException("Lección no encontrada");
        }

        // REGLA DE NEGOCIO: Validar que el nuevo Order no esté duplicado (si cambió)
        if (lesson.Order != updateLessonDto.Order)
        {
            var existingLessons = await _lessonRepository.GetLessonsByCourseIdAsync(lesson.CourseId);
            var duplicateOrder = existingLessons.FirstOrDefault(
                l => l.Order == updateLessonDto.Order && l.Id != id);
            
            if (duplicateOrder != null)
            {
                throw new InvalidOperationException(
                    $"Ya existe una lección con el orden {updateLessonDto.Order} en este curso");
            }
        }

        lesson.Title = updateLessonDto.Title;
        lesson.Order = updateLessonDto.Order;

        await _lessonRepository.UpdateAsync(lesson);

        return MapToDto(lesson);
    }

    public async Task ReorderLessonsAsync(Guid courseId, List<ReorderLessonDto> reorderData)
    {
        // Validar que el curso existe
        var course = await _courseRepository.GetByIdAsync(courseId);
        if (course == null)
        {
            throw new InvalidOperationException("El curso especificado no existe");
        }

        // REGLA DE NEGOCIO: Validar que no haya órdenes duplicados en los datos recibidos
        var orders = reorderData.Select(r => r.NewOrder).ToList();
        var duplicates = orders.GroupBy(o => o).Where(g => g.Count() > 1).Select(g => g.Key).ToList();
        
        if (duplicates.Any())
        {
            throw new InvalidOperationException(
                $"Se detectaron órdenes duplicados: {string.Join(", ", duplicates)}");
        }

        // Obtener todas las lecciones del curso
        var lessons = await _lessonRepository.GetLessonsByCourseIdAsync(courseId);
        var lessonsList = lessons.ToList();

        // Validar que todas las lecciones a reordenar existen y pertenecen al curso
        foreach (var reorder in reorderData)
        {
            var lesson = lessonsList.FirstOrDefault(l => l.Id == reorder.LessonId);
            if (lesson == null)
            {
                throw new InvalidOperationException(
                    $"La lección con ID {reorder.LessonId} no existe o no pertenece al curso");
            }
        }

        // Aplicar el reordenamiento
        foreach (var reorder in reorderData)
        {
            var lesson = lessonsList.First(l => l.Id == reorder.LessonId);
            lesson.Order = reorder.NewOrder;
            await _lessonRepository.UpdateAsync(lesson);
        }
    }

    public async Task DeleteLessonAsync(Guid id)
    {
        var lesson = await _lessonRepository.GetByIdAsync(id);

        if (lesson == null)
        {
            throw new InvalidOperationException("Lección no encontrada");
        }

        await _lessonRepository.DeleteAsync(id);
    }

    private static LessonDto MapToDto(Lesson lesson)
    {
        return new LessonDto
        {
            Id = lesson.Id,
            CourseId = lesson.CourseId,
            Title = lesson.Title,
            Order = lesson.Order,
            CreatedAt = lesson.CreatedAt,
            UpdatedAt = lesson.UpdatedAt
        };
    }
}
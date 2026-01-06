using CoursePlatform.Application.DTOs;

namespace CoursePlatform.Application.Interfaces;

public interface ILessonService
{
    Task<LessonDto> CreateLessonAsync(CreateLessonDto createLessonDto);
    Task<LessonDto> UpdateLessonAsync(Guid id, UpdateLessonDto updateLessonDto);
    Task ReorderLessonsAsync(Guid courseId, List<ReorderLessonDto> reorderData);
    Task DeleteLessonAsync(Guid id);
}
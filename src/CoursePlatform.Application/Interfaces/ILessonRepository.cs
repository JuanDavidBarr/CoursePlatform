using CoursePlatform.Domain.Entities;

namespace CoursePlatform.Application.Interfaces;

public interface ILessonRepository : IBaseRepository<Lesson>
{
    Task<IEnumerable<Lesson>> GetLessonsByCourseIdAsync(Guid courseId);
}